<template>
  <div class="member-panel flex flex-col gap-3 min-w-0">
    <!-- 筛选栏 -->
    <div class="bg-white rounded-lg border border-gray-200 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <el-select v-model="filters.keywordField" style="width: 110px" size="default">
          <el-option label="用户名" value="username" />
          <el-option label="真实姓名" value="realName" />
          <el-option label="手机号" value="phone" />
          <el-option label="邮箱" value="email" />
        </el-select>
        <el-input
          v-model="filters.keyword"
          placeholder="搜索内容"
          clearable
          style="width: 200px"
          @keyup.enter="loadData(1)"
        >
          <template #suffix>
            <el-icon class="cursor-pointer text-gray-400" @click="loadData(1)"><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="filters.role" placeholder="角色" clearable style="width: 120px">
          <el-option v-for="r in roleOptions" :key="r.value" :label="r.label" :value="r.value" />
        </el-select>
        <el-select v-model="filters.status" placeholder="用户状态" clearable style="width: 120px">
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <el-button type="primary" @click="loadData(1)">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="bg-white rounded-lg border border-gray-200 px-3 py-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-2">
          <el-button type="primary" :disabled="!deptId" @click="$emit('assign')">分配用户</el-button>
          <el-button :disabled="!selected.length" @click="handleRemove">移除用户</el-button>
          <el-button :disabled="!selected.length" @click="handleSetSupervisor">设置主管</el-button>
          <el-button :disabled="!selected.length" @click="handleRemoveSupervisor">移除主管</el-button>
          <el-button :disabled="!selected.length" @click="$emit('change-dept', selectedIds)">变更部门</el-button>
          <span class="text-xs text-gray-400 ml-1">已选 {{ selected.length }} 条信息</span>
        </div>
        <div class="flex items-center gap-2">
          <el-select v-model="directOnly" style="width: 180px" size="small" @change="loadData(1)">
            <el-option label="仅展示部门直属成员" :value="true" />
            <el-option label="展示全部下级成员" :value="false" />
          </el-select>
          <el-button :icon="Refresh" circle size="small" @click="loadData()" />
        </div>
      </div>
    </div>

    <!-- 表格 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        v-loading="loading"
        :data="list"
        size="small"
        row-key="id"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="44" align="center" />
        <el-table-column prop="username" label="用户名" width="90" />
        <el-table-column prop="realName" label="真实姓名" width="90" />
        <el-table-column prop="phone" label="手机号" width="120" />
        <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
        <el-table-column prop="role" label="角色" width="90" />
        <el-table-column label="直属部门" min-width="160">
          <template #default="{ row }">
            <span>{{ getDirectDeptName(row) }}</span>
            <StatusBadge
              v-if="isLeader(row)"
              type="primary"
              :label="leaderLabel(row)"
              class="ml-1"
            />
          </template>
        </el-table-column>
        <el-table-column prop="position" label="岗位" width="90" />
        <el-table-column prop="supervisor" label="上级主管" width="90">
          <template #default="{ row }">{{ row.supervisor || '-' }}</template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <StatusBadge :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <span class="op-btn" @click="handleRemoveOne(row)">移除用户</span>
            <span class="op-btn" @click="$emit('change-dept', [row.id])">变更部门</span>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无成员" :image-size="72" />
        </template>
      </el-table>

      <div class="flex justify-end px-4 py-3 border-t border-gray-100">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, prev, pager, next, sizes, jumper"
          background
          small
          @current-change="loadData"
          @size-change="loadData(1)"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { orgApi } from '@/mock'
import { departments, roles } from '@/mock/data'
import type { User } from '@/types'
import {
  deptHeadLabel,
  getUserDirectDept,
  isDeptLeader,
} from '@/utils/dept'

const props = defineProps<{
  deptId: number | null
}>()

const emit = defineEmits<{
  (e: 'assign'): void
  (e: 'change-dept', userIds: number[]): void
  (e: 'refresh-tree'): void
}>()

const loading = ref(false)
const list = ref<User[]>([])
const selected = ref<User[]>([])
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)
const directOnly = ref(true)

const filters = reactive({
  keyword: '',
  keywordField: 'username',
  role: '',
  status: '',
})

const roleOptions = roles.map((r) => ({ label: r.name, value: r.name }))
const selectedIds = computed(() => selected.value.map((u) => u.id))

watch(
  () => props.deptId,
  () => loadData(1),
  { immediate: true },
)

async function loadData(p = page.value) {
  if (!props.deptId) {
    list.value = []
    total.value = 0
    return
  }
  page.value = p
  loading.value = true
  try {
    const res = await orgApi.listMembers({
      deptId: props.deptId,
      directOnly: directOnly.value,
      page: page.value,
      pageSize: pageSize.value,
      keyword: filters.keyword,
      keywordField: filters.keywordField,
      role: filters.role || undefined,
      status: filters.status || undefined,
    })
    list.value = res.list
    total.value = res.total
    selected.value = []
  } finally {
    loading.value = false
  }
}

function resetFilters() {
  filters.keyword = ''
  filters.keywordField = 'username'
  filters.role = ''
  filters.status = ''
  loadData(1)
}

function onSelectionChange(rows: User[]) {
  selected.value = rows
}

function getDirectDeptName(row: User) {
  const parts = row.dept.split('/')
  return parts[parts.length - 1] || row.dept
}

function isLeader(row: User) {
  const dept = getUserDirectDept(row, departments)
  return dept ? isDeptLeader(row, dept) : false
}

function leaderLabel(row: User) {
  const dept = getUserDirectDept(row, departments)
  return dept ? deptHeadLabel(dept.id, departments) : ''
}

async function handleRemove() {
  if (!props.deptId || !selected.value.length) return
  await ElMessageBox.confirm(`确定将选中的 ${selected.value.length} 名用户从当前部门移除吗？`, '移除用户', {
    type: 'warning',
  })
  await orgApi.removeUsers(
    props.deptId,
    selected.value.map((u) => u.id),
  )
  ElMessage.success('已移除')
  emit('refresh-tree')
  loadData()
}

async function handleRemoveOne(row: User) {
  if (!props.deptId) return
  await ElMessageBox.confirm(`确定将「${row.realName}」从当前部门移除吗？`, '移除用户', { type: 'warning' })
  await orgApi.removeUsers(props.deptId, [row.id])
  ElMessage.success('已移除')
  emit('refresh-tree')
  loadData()
}

async function handleSetSupervisor() {
  const { value } = await ElMessageBox.prompt('请输入上级主管姓名', '设置主管', {
    confirmButtonText: '确定',
    inputPlaceholder: '如 陈雪',
  })
  if (!value?.trim()) return
  await orgApi.setSupervisor(selectedIds.value, value.trim())
  ElMessage.success('主管已设置')
  loadData()
}

async function handleRemoveSupervisor() {
  await orgApi.removeSupervisor(selectedIds.value)
  ElMessage.success('已移除主管')
  loadData()
}

defineExpose({ loadData })
</script>
