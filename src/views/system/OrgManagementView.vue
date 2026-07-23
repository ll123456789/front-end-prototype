<template>
  <div class="org-management">
    <el-tabs v-model="activeTab" class="org-tabs" @tab-change="onTabChange">
      <el-tab-pane label="成员" name="members" />
      <el-tab-pane label="部门" name="departments" />
    </el-tabs>

    <!-- 成员 Tab：左侧部门树 + 右侧成员列表 -->
    <div v-show="activeTab === 'members'" class="flex gap-4" style="min-height: calc(100vh - 180px)">
      <div class="w-56 shrink-0" style="min-height: 480px">
        <DeptTreePanel
          :tree-data="deptTree"
          :selected-id="selectedDeptId"
          @select="onDeptSelect"
        />
      </div>
      <div class="flex-1 min-w-0">
        <MemberPanel
          ref="memberPanelRef"
          :dept-id="selectedDeptId"
          @assign="assignVisible = true"
          @change-dept="openChangeDept"
          @refresh-tree="refreshTree"
        />
      </div>
    </div>

    <!-- 部门 Tab：全宽树形表格 -->
    <div v-show="activeTab === 'departments'">
      <DeptTablePanel
        ref="deptTableRef"
        @add="openAddDept()"
        @edit="openEditDept"
        @add-sub="openAddDept"
        @view-members="viewMembersInDept"
        @refresh="refreshTree"
      />
    </div>

    <!-- 弹窗 -->
    <AssignUserDialog
      v-model="assignVisible"
      :dept-id="selectedDeptId"
      @success="onAssignSuccess"
    />
    <DeptFormDialog
      v-model="deptFormVisible"
      :edit-row="editingDept"
      :default-parent-id="defaultParentId"
      @success="onDeptFormSuccess"
    />
    <ChangeDeptDialog
      v-model="changeDeptVisible"
      :user-ids="changeDeptUserIds"
      @success="onChangeDeptSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AssignUserDialog from './org/AssignUserDialog.vue'
import ChangeDeptDialog from './org/ChangeDeptDialog.vue'
import DeptFormDialog from './org/DeptFormDialog.vue'
import DeptTablePanel from './org/DeptTablePanel.vue'
import DeptTreePanel from './org/DeptTreePanel.vue'
import MemberPanel from './org/MemberPanel.vue'
import { orgApi } from '@/mock'
import type { Department } from '@/types'
import type { DeptTreeNode } from '@/utils/dept'

const route = useRoute()
const router = useRouter()

const activeTab = ref<'members' | 'departments'>('members')
const deptTree = ref<DeptTreeNode[]>([])
const selectedDeptId = ref<number | null>(null)

const memberPanelRef = ref<InstanceType<typeof MemberPanel>>()
const deptTableRef = ref<InstanceType<typeof DeptTablePanel>>()

const assignVisible = ref(false)
const deptFormVisible = ref(false)
const changeDeptVisible = ref(false)
const editingDept = ref<Department | null>(null)
const defaultParentId = ref<number | null>(null)
const changeDeptUserIds = ref<number[]>([])

async function refreshTree() {
  deptTree.value = await orgApi.getDeptTree()
  if (!selectedDeptId.value && deptTree.value.length) {
    selectedDeptId.value = deptTree.value[0].id
  }
}

function onDeptSelect(deptId: number) {
  selectedDeptId.value = deptId
}

function openAddDept(parentId?: number | null) {
  editingDept.value = null
  defaultParentId.value = parentId ?? null
  deptFormVisible.value = true
}

function openEditDept(row: Department) {
  editingDept.value = row
  defaultParentId.value = null
  deptFormVisible.value = true
}

function openChangeDept(userIds: number[]) {
  changeDeptUserIds.value = userIds
  changeDeptVisible.value = true
}

function viewMembersInDept(deptId: number) {
  selectedDeptId.value = deptId
  activeTab.value = 'members'
  router.replace({ query: { tab: 'members' } })
}

function onAssignSuccess() {
  refreshTree()
  memberPanelRef.value?.loadData()
  deptTableRef.value?.loadData()
}

function onDeptFormSuccess() {
  refreshTree()
  deptTableRef.value?.loadData()
}

function onChangeDeptSuccess() {
  refreshTree()
  memberPanelRef.value?.loadData()
  deptTableRef.value?.loadData()
}

function onTabChange(tab: string | number) {
  router.replace({ query: { tab: String(tab) } })
}

watch(
  () => route.query.tab,
  (tab) => {
    if (tab === 'departments') activeTab.value = 'departments'
    else if (tab === 'members') activeTab.value = 'members'
  },
  { immediate: true },
)

onMounted(() => refreshTree())
</script>

<style scoped>
.org-management :deep(.org-tabs .el-tabs__header) {
  margin-bottom: 16px;
  background: #fff;
  padding: 0 16px;
  border-radius: 8px;
  border: 1px solid #e5e7eb;
}
.org-management :deep(.org-tabs .el-tabs__nav-wrap::after) {
  height: 1px;
}
</style>
