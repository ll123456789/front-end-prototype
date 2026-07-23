<template>
  <div>
    <CrudPage ref="crudRef" :config="config" :api="dataPermissionApi">
      <template #header-actions>
        <el-button type="primary" @click="crudRef?.openCreate()">添加规则</el-button>
      </template>

      <template #extra-operations="{ row }">
        <span class="op-btn" @click="openPermConfig(row)">权限配置</span>
        <el-dropdown trigger="click" @command="(cmd: string) => handleMore(cmd, row)">
          <span class="op-btn-gray px-1 cursor-pointer">···</span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="edit">编辑</el-dropdown-item>
              <el-dropdown-item command="delete">删除</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </CrudPage>

    <DataPermConfigDialog
      v-model="configVisible"
      :rule="configTarget"
      @success="crudRef?.loadData()"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import DataPermConfigDialog from './dataPermission/DataPermConfigDialog.vue'
import { dataPermissionApi } from '@/mock'
import type { DataPermission } from '@/types'

const config: CrudPageConfig = {
  title: '数据权限',
  description: '数据规则与应用成员管理',
  entityLabel: '规则',
  hideCreate: true,
  hideKeyword: true,
  hideEdit: true,
  hideDelete: true,
  hideDetail: true,
  hideStatusToggle: true,
  moduleKey: 'dataPermission',
  columns: [
    { prop: 'name', label: '规则名称', minWidth: 180 },
    { prop: 'description', label: '规则描述', minWidth: 200 },
    { prop: 'members', label: '应用成员', minWidth: 160 },
    { prop: 'createdAt', label: '创建时间', width: 160, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 160, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 90 },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'name', label: '规则名称', required: true },
        {
          prop: 'members',
          label: '应用成员',
          required: true,
          placeholder: '如 李云，陈木（多人以逗号分隔）',
        },
        { prop: 'description', label: '规则描述', type: 'textarea', full: true },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 520,
  operationWidth: 160,
  deleteMessage:
    '确定删除该数据权限规则吗？删除后应用成员的数据可见范围将回退为默认（仅本人），此操作不可恢复。',
}

const crudRef = ref<InstanceType<typeof CrudPage>>()
const configVisible = ref(false)
const configTarget = ref<DataPermission | null>(null)

function openPermConfig(row: DataPermission) {
  configTarget.value = row
  configVisible.value = true
}

function handleMore(cmd: string, row: DataPermission) {
  if (cmd === 'edit') {
    crudRef.value?.openEdit(row)
  } else if (cmd === 'delete') {
    crudRef.value?.openDelete(row)
  }
}
</script>
