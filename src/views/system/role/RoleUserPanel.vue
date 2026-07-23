<template>
  <div class="role-user-panel">
    <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
      <div class="flex items-center gap-2">
        <el-button type="primary" :disabled="!roleId" @click="$emit('assign')">分配用户</el-button>
        <el-button :disabled="!selected.length" @click="handleBatchRemove">批量移除</el-button>
      </div>
      <el-input
        v-model="keyword"
        placeholder="搜索用户"
        clearable
        style="width: 200px"
        @keyup.enter="loadData(1)"
      >
        <template #suffix>
          <el-icon class="cursor-pointer text-gray-400" @click="loadData(1)"><Search /></el-icon>
        </template>
      </el-input>
    </div>

    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        v-loading="loading"
        :data="list"
        size="small"
        row-key="id"
        @selection-change="onSelectionChange"
      >
        <el-table-column type="selection" width="44" align="center" />
        <el-table-column prop="username" label="用户名" width="100" />
        <el-table-column prop="realName" label="真实姓名" width="100" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" min-width="160" show-overflow-tooltip />
        <el-table-column prop="position" label="岗位" width="90" />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <StatusBadge :status="row.status" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="80" fixed="right">
          <template #default="{ row }">
            <span class="op-btn" @click="handleRemoveOne(row)">移除</span>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无用户" :image-size="72" />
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
import { ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { roleOrgApi } from '@/mock'
import type { User } from '@/types'

const props = defineProps<{
  roleId: number | null
}>()

defineEmits<{
  (e: 'assign'): void
}>()

const loading = ref(false)
const list = ref<User[]>([])
const selected = ref<User[]>([])
const keyword = ref('')
const page = ref(1)
const pageSize = ref(20)
const total = ref(0)

watch(
  () => props.roleId,
  () => loadData(1),
  { immediate: true },
)

async function loadData(p = page.value) {
  if (!props.roleId) {
    list.value = []
    total.value = 0
    return
  }
  page.value = p
  loading.value = true
  try {
    const res = await roleOrgApi.listRoleUsers(props.roleId, {
      page: page.value,
      pageSize: pageSize.value,
      keyword: keyword.value,
    })
    list.value = res.list
    total.value = res.total
    selected.value = []
  } finally {
    loading.value = false
  }
}

function onSelectionChange(rows: User[]) {
  selected.value = rows
}

async function handleBatchRemove() {
  if (!props.roleId || !selected.value.length) return
  await ElMessageBox.confirm(`确定移除选中的 ${selected.value.length} 名用户吗？`, '批量移除', {
    type: 'warning',
  })
  await roleOrgApi.removeUsers(
    props.roleId,
    selected.value.map((u) => u.id),
  )
  ElMessage.success('已移除')
  loadData()
}

async function handleRemoveOne(row: User) {
  if (!props.roleId) return
  await ElMessageBox.confirm(`确定将「${row.realName}」从该角色移除吗？`, '移除用户', {
    type: 'warning',
  })
  await roleOrgApi.removeUsers(props.roleId, [row.id])
  ElMessage.success('已移除')
  loadData()
}

defineExpose({ loadData })
</script>
