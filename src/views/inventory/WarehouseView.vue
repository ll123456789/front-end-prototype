<template>
  <CrudPage :config="config" :api="warehouseApi" />
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { warehouseApi } from '@/mock'
import { suppliers, users, warehouses } from '@/mock/data'

const supplierOptions = suppliers.map((s) => ({ label: s.shortName, value: s.shortName }))
const userOptions = users.map((u) => ({ label: u.realName, value: u.realName }))

const config: CrudPageConfig = {
  title: '仓库资料',
  description: '仓库档案与联系人管理',
  entityLabel: '仓库',
  moduleKey: 'warehouse',
  keywordOptions: [
    { label: '仓库名称', value: 'name' },
    { label: '仓库编码', value: 'code' },
  ],
  keywordPlaceholder: '搜索仓库名称 / 编码',
  filters: [
    { param: 'supplier', label: '关联供应商', type: 'select', options: supplierOptions, width: 140 },
    { param: 'owner', label: '负责人', type: 'select', options: userOptions, width: 120 },
    { param: 'date', label: '创建时间', type: 'daterange' },
  ],
  columns: [
    { prop: 'name', label: '仓库名称', minWidth: 160 },
    { prop: 'code', label: '仓库编码', width: 120 },
    { prop: 'supplier', label: '关联供应商', width: 120 },
    { prop: 'owner', label: '负责人', width: 100 },
    { prop: 'address', label: '地址', minWidth: 200 },
    { prop: 'contact', label: '联系人', width: 100 },
    { prop: 'phone', label: '手机号', width: 120 },
    { prop: 'email', label: '邮箱', minWidth: 150 },
    { prop: 'status', label: '状态', width: 90, format: 'status' },
    { prop: 'createdAt', label: '创建时间', width: 150, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新', width: 150, format: 'datetime' },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'name', label: '仓库名称', required: true, placeholder: '如 鑫创誉供应商仓' },
        { prop: 'code', label: '仓库编码', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'supplier', label: '关联供应商', type: 'select', options: supplierOptions, required: true },
        { prop: 'owner', label: '负责人', type: 'select', options: userOptions },
        { prop: 'address', label: '详细地址', full: true },
      ],
    },
    {
      title: '联系方式',
      fields: [
        { prop: 'contact', label: '联系人', required: true },
        { prop: 'phone', label: '手机号', required: true },
        { prop: 'email', label: '邮箱' },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 640,
  generateOnCreate: {
    code: () => `WHSUP${String(100 + warehouses.length + 1)}`,
  },
}
</script>
