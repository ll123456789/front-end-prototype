<template>
  <div class="role-list-panel bg-white rounded-lg border border-gray-200 flex flex-col h-full">
    <div class="flex items-center justify-between px-4 py-3 border-b border-gray-100">
      <span class="text-sm font-semibold text-gray-800">角色</span>
      <span class="text-sm text-blue-600 cursor-pointer hover:underline" @click="$emit('add')">添加角色</span>
    </div>
    <div class="px-3 py-2 border-b border-gray-100">
      <el-input
        v-model="keyword"
        placeholder="搜索角色"
        clearable
        size="small"
        @input="onSearch"
      >
        <template #suffix>
          <el-icon class="text-gray-400"><Search /></el-icon>
        </template>
      </el-input>
    </div>
    <div class="flex-1 overflow-y-auto py-1">
      <div
        v-for="role in filteredRoles"
        :key="role.id"
        class="role-item flex items-center justify-between px-4 py-2.5 cursor-pointer text-sm"
        :class="{ active: role.id === selectedId }"
        @click="$emit('select', role.id)"
      >
        <div class="flex items-center gap-2 min-w-0">
          <span class="truncate">{{ role.name }}</span>
          <StatusBadge v-if="role.isSystem" type="success" label="系统角色" />
        </div>
        <el-dropdown
          v-if="!role.isSystem"
          trigger="click"
          @command="(cmd: string) => $emit('more', cmd, role)"
          @click.stop
        >
          <span class="text-gray-400 hover:text-gray-600 px-1">···</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="edit">编辑</el-dropdown-item>
              <el-dropdown-item command="delete">删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
      <el-empty v-if="!filteredRoles.length" description="无匹配角色" :image-size="48" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { Search } from '@element-plus/icons-vue'
import StatusBadge from '@/components/StatusBadge.vue'
import { roleOrgApi } from '@/mock'
import type { Role } from '@/types'

defineProps<{
  selectedId: number | null
}>()

defineEmits<{
  (e: 'select', id: number): void
  (e: 'add'): void
  (e: 'more', cmd: string, role: Role): void
}>()

const keyword = ref('')
const allRoles = ref<Role[]>([])
const filteredRoles = ref<Role[]>([])

async function loadRoles() {
  allRoles.value = await roleOrgApi.listRoles()
  applyFilter()
}

function applyFilter() {
  const kw = keyword.value.trim().toLowerCase()
  filteredRoles.value = kw
    ? allRoles.value.filter(
        (r) =>
          r.name.toLowerCase().includes(kw) ||
          r.description.toLowerCase().includes(kw),
      )
    : [...allRoles.value]
}

function onSearch() {
  applyFilter()
}

onMounted(() => loadRoles())

defineExpose({ loadRoles })
</script>

<style scoped>
.role-item:hover {
  background: #f9fafb;
}
.role-item.active {
  background: #f3f4f6;
  color: #111827;
  font-weight: 500;
}
</style>
