<template>
  <div class="dept-tree-panel bg-white rounded-lg border border-gray-200 flex flex-col h-full">
    <div class="flex items-center gap-2 px-4 py-3 border-b border-gray-100 text-sm font-semibold text-gray-800">
      <el-icon class="text-blue-500"><OfficeBuilding /></el-icon>
      部门管理
    </div>
    <div class="flex-1 overflow-y-auto p-2">
      <el-tree
        ref="treeRef"
        :data="treeData"
        node-key="id"
        :props="{ label: 'name', children: 'children' }"
        highlight-current
        :expand-on-click-node="false"
        default-expand-all
        @node-click="onNodeClick"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'
import { OfficeBuilding } from '@element-plus/icons-vue'
import type { DeptTreeNode } from '@/utils/dept'

const props = defineProps<{
  treeData: DeptTreeNode[]
  selectedId?: number | null
}>()

const emit = defineEmits<{
  (e: 'select', deptId: number): void
}>()

const treeRef = ref()

function onNodeClick(data: DeptTreeNode) {
  emit('select', data.id)
}

watch(
  () => props.selectedId,
  (id) => {
    if (id && treeRef.value) {
      treeRef.value.setCurrentKey(id)
    }
  },
  { immediate: true },
)
</script>

<style scoped>
.dept-tree-panel :deep(.el-tree-node__content) {
  height: 32px;
  border-radius: 4px;
}
.dept-tree-panel :deep(.el-tree-node.is-current > .el-tree-node__content) {
  background-color: #eff6ff;
  color: #2563eb;
}
</style>
