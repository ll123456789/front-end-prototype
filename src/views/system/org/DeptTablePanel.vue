<template>
  <div class="dept-table-panel flex flex-col gap-3">
    <!-- 筛选栏 -->
    <div class="bg-white rounded-lg border border-gray-200 p-3">
      <div class="flex flex-wrap items-center gap-2">
        <el-select v-model="filters.keywordField" style="width: 110px">
          <el-option label="部门名称" value="name" />
        </el-select>
        <el-input
          v-model="filters.keyword"
          placeholder="搜索内容"
          clearable
          style="width: 200px"
          @keyup.enter="applyFilter"
        >
          <template #suffix>
            <el-icon class="cursor-pointer text-gray-400" @click="applyFilter"><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="filters.leader" placeholder="部门负责人" clearable style="width: 130px">
          <el-option v-for="u in leaderOptions" :key="u" :label="u" :value="u" />
        </el-select>
        <el-select v-model="filters.status" placeholder="状态" clearable style="width: 100px">
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <el-button type="primary" @click="applyFilter">查询</el-button>
        <el-button @click="resetFilters">重置</el-button>
      </div>
    </div>

    <!-- 工具栏 -->
    <div class="bg-white rounded-lg border border-gray-200 px-3 py-2 flex items-center justify-between">
      <el-button type="primary" @click="$emit('add')">添加部门</el-button>
      <el-button :icon="Refresh" circle size="small" @click="loadData" />
    </div>

    <!-- 树形表格 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        v-loading="loading"
        :data="treeTableData"
        size="small"
        row-key="id"
        default-expand-all
        :tree-props="{ children: 'children' }"
      >
        <el-table-column prop="name" label="部门名称" min-width="200" />
        <el-table-column label="部门人数" width="90" align="center">
          <template #default="{ row }">
            <span
              class="text-blue-600 cursor-pointer hover:underline"
              @click="$emit('view-members', row.id)"
            >
              {{ row.memberCount }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="leader" label="部门负责人" min-width="140" show-overflow-tooltip />
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status === 'enabled'"
              size="small"
              @change="toggleStatus(row)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <span class="op-btn" @click="$emit('edit', row)">编辑</span>
            <span class="op-btn" @click="$emit('add-sub', row.id)">添加子部门</span>
            <el-dropdown trigger="click" @command="(cmd: string) => handleMore(cmd, row)">
              <span class="op-btn-gray px-1 cursor-pointer">···</span>
              <template #dropdown>
                <el-dropdown-menu>
                  <el-dropdown-item command="delete">删除</el-dropdown-item>
                </el-dropdown-menu>
              </template>
            </el-dropdown>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无部门" :image-size="72" />
        </template>
      </el-table>

      <div class="flex justify-end px-4 py-3 border-t border-gray-100">
        <span class="text-xs text-gray-400 mr-3 self-center">共 {{ totalCount }} 条</span>
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :total="totalCount"
          :page-sizes="[10, 20, 50]"
          layout="prev, pager, next, sizes, jumper"
          background
          small
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Refresh, Search } from '@element-plus/icons-vue'
import { orgApi } from '@/mock'
import { users } from '@/mock/data'
import type { Department } from '@/types'
import { buildDeptTree, type DeptTreeNode } from '@/utils/dept'

const emit = defineEmits<{
  (e: 'add'): void
  (e: 'edit', row: Department): void
  (e: 'add-sub', parentId: number): void
  (e: 'view-members', deptId: number): void
  (e: 'refresh'): void
}>()

const loading = ref(false)
const allDepts = ref<Department[]>([])
const treeTableData = ref<DeptTreeNode[]>([])
const totalCount = ref(0)
const page = ref(1)
const pageSize = ref(20)

const filters = reactive({
  keyword: '',
  keywordField: 'name',
  leader: '',
  status: '',
})

const leaderOptions = [...new Set(users.map((u) => u.realName))]

function filterDepts(list: Department[]): Department[] {
  let result = [...list]
  const keyword = filters.keyword.trim().toLowerCase()
  if (keyword) {
    result = result.filter(
      (d) => d.name.toLowerCase().includes(keyword) || d.leader.toLowerCase().includes(keyword),
    )
  }
  if (filters.leader) {
    result = result.filter((d) =>
      d.leader.split(/[,，]/).map((s) => s.trim()).includes(filters.leader),
    )
  }
  if (filters.status) {
    result = result.filter((d) => d.status === filters.status)
  }
  return result
}

/** 保留命中节点及其祖先，构建可展示的树 */
function buildDisplayTree(filtered: Department[], all: Department[]): DeptTreeNode[] {
  if (!filtered.length) return []
  const keepIds = new Set<number>()
  filtered.forEach((d) => {
    keepIds.add(d.id)
    let current = all.find((x) => x.id === d.parentId)
    while (current) {
      keepIds.add(current.id)
      current = current.parentId ? all.find((x) => x.id === current!.parentId) : undefined
    }
  })
  const nodes = all.filter((d) => keepIds.has(d.id))
  return buildDeptTree(nodes)
}

async function loadData() {
  loading.value = true
  try {
    const tree = await orgApi.getDeptTree()
    allDepts.value = flattenTree(tree)
    applyFilter()
  } finally {
    loading.value = false
  }
}

function flattenTree(nodes: DeptTreeNode[]): Department[] {
  const result: Department[] = []
  function walk(list: DeptTreeNode[]) {
    list.forEach((n) => {
      const { children, ...dept } = n
      result.push(dept as Department)
      if (children?.length) walk(children)
    })
  }
  walk(nodes)
  return result
}

function applyFilter() {
  const filtered = filterDepts(allDepts.value)
  totalCount.value = filtered.length
  treeTableData.value = buildDisplayTree(filtered, allDepts.value)
}

function resetFilters() {
  filters.keyword = ''
  filters.leader = ''
  filters.status = ''
  applyFilter()
}

async function toggleStatus(row: Department) {
  await orgApi.toggleDeptStatus(row.id)
  ElMessage.success(row.status === 'enabled' ? '已禁用' : '已启用')
  loadData()
  emit('refresh')
}

async function handleMore(cmd: string, row: Department) {
  if (cmd === 'delete') {
    await ElMessageBox.confirm(`确定删除部门「${row.name}」吗？`, '删除部门', { type: 'warning' })
    await orgApi.removeDept(row.id)
    ElMessage.success('已删除')
    loadData()
    emit('refresh')
  }
}

onMounted(() => loadData())

defineExpose({ loadData })
</script>
