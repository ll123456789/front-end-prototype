<template>
  <div class="role-management flex gap-4" style="min-height: calc(100vh - 140px)">
    <!-- 左侧角色列表 -->
    <div class="w-56 shrink-0">
      <RoleListPanel
        ref="listRef"
        :selected-id="selectedRoleId"
        @select="onRoleSelect"
        @add="openAddRole"
        @more="handleRoleMore"
      />
    </div>

    <!-- 右侧详情 -->
    <div class="flex-1 min-w-0">
      <div v-if="currentRole" class="bg-white rounded-lg border border-gray-200">
        <!-- 角色头部 -->
        <div class="px-5 pt-5 pb-3 border-b border-gray-100">
          <div class="flex items-start justify-between">
            <div>
              <h2 class="text-lg font-semibold text-gray-900">{{ currentRole.name }}</h2>
              <p class="text-sm text-gray-500 mt-1">{{ currentRole.description || '角色描述' }}</p>
              <p class="text-xs text-gray-400 mt-2">
                更新时间 {{ formatDateTime(currentRole.updatedAt) }}
              </p>
            </div>
            <el-button
              v-if="!currentRole.isSystem"
              type="danger"
              plain
              size="small"
              @click="handleDeleteRole"
            >
              删除
            </el-button>
          </div>
        </div>

        <!-- Tabs -->
        <el-tabs v-model="activeTab" class="role-detail-tabs px-5">
          <el-tab-pane label="角色用户" name="users">
            <RoleUserPanel
              ref="userPanelRef"
              :role-id="selectedRoleId"
              @assign="assignVisible = true"
            />
          </el-tab-pane>
          <el-tab-pane label="功能权限" name="func">
            <RoleFuncPermPanel :role-id="selectedRoleId" />
          </el-tab-pane>
          <el-tab-pane label="字段权限" name="field">
            <RoleFieldPermPanel :role-id="selectedRoleId" />
          </el-tab-pane>
          <el-tab-pane label="数据权限" name="data">
            <RoleDataPermPanel :role-id="selectedRoleId" />
          </el-tab-pane>
        </el-tabs>
      </div>

      <el-empty v-else description="请选择角色" :image-size="80" class="mt-20" />
    </div>

    <!-- 弹窗 -->
    <RoleFormDialog
      v-model="formVisible"
      :edit-row="editingRole"
      @success="onFormSuccess"
    />
    <AssignRoleUserDialog
      v-model="assignVisible"
      :role-id="selectedRoleId"
      @success="onAssignSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import AssignRoleUserDialog from './role/AssignRoleUserDialog.vue'
import RoleDataPermPanel from './role/RoleDataPermPanel.vue'
import RoleFieldPermPanel from './role/RoleFieldPermPanel.vue'
import RoleFormDialog from './role/RoleFormDialog.vue'
import RoleFuncPermPanel from './role/RoleFuncPermPanel.vue'
import RoleListPanel from './role/RoleListPanel.vue'
import RoleUserPanel from './role/RoleUserPanel.vue'
import { roleOrgApi } from '@/mock'
import type { Role } from '@/types'
import { formatDateTime } from '@/utils/format'

const listRef = ref<InstanceType<typeof RoleListPanel>>()
const userPanelRef = ref<InstanceType<typeof RoleUserPanel>>()

const selectedRoleId = ref<number | null>(null)
const currentRole = ref<Role | null>(null)
const activeTab = ref('users')

const formVisible = ref(false)
const assignVisible = ref(false)
const editingRole = ref<Role | null>(null)

async function loadCurrentRole() {
  if (!selectedRoleId.value) {
    currentRole.value = null
    return
  }
  currentRole.value = (await roleOrgApi.getRole(selectedRoleId.value)) ?? null
}

async function initRoles() {
  await listRef.value?.loadRoles()
  const roles = await roleOrgApi.listRoles()
  if (roles.length && !selectedRoleId.value) {
    selectedRoleId.value = roles[0].id
  }
}

function onRoleSelect(id: number) {
  selectedRoleId.value = id
}

function openAddRole() {
  editingRole.value = null
  formVisible.value = true
}

function handleRoleMore(cmd: string, role: Role) {
  if (cmd === 'edit') {
    editingRole.value = role
    formVisible.value = true
  } else if (cmd === 'delete') {
    selectedRoleId.value = role.id
    handleDeleteRole()
  }
}

async function handleDeleteRole() {
  if (!currentRole.value || currentRole.value.isSystem) return
  await ElMessageBox.confirm(
    `确定删除角色「${currentRole.value.name}」吗？关联用户将失去该角色权限。`,
    '删除角色',
    { type: 'warning' },
  )
  await roleOrgApi.removeRole(currentRole.value.id)
  ElMessage.success('已删除')
  selectedRoleId.value = null
  await listRef.value?.loadRoles()
  const roles = await roleOrgApi.listRoles()
  if (roles.length) selectedRoleId.value = roles[0].id
}

function onFormSuccess() {
  listRef.value?.loadRoles()
  loadCurrentRole()
}

function onAssignSuccess() {
  userPanelRef.value?.loadData()
}

watch(selectedRoleId, () => loadCurrentRole())

onMounted(async () => {
  await initRoles()
})
</script>

<style scoped>
.role-management :deep(.role-detail-tabs .el-tabs__header) {
  margin-bottom: 16px;
}
.role-management :deep(.role-detail-tabs .el-tabs__content) {
  padding-bottom: 16px;
}
</style>
