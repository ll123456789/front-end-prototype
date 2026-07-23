<template>
  <CrudPage :config="config" :api="supplierApi">
    <template #col-changeStatus="{ row }">
      <StatusBadge :type="row.changeStatus === '已生效' ? 'success' : 'warning'" :label="row.changeStatus" />
    </template>
    <template #col-cooperation="{ row }">
      <StatusBadge :type="row.cooperation === '合作中' ? 'success' : 'warning'" :label="row.cooperation" />
    </template>
    <template #col-linkedUsers="{ row }">
      <span class="text-blue-600 cursor-pointer hover:underline" @click="showLinkedUsers(row)">
        {{ row.linkedUsers }}
      </span>
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { supplierApi } from '@/mock'
import { suppliers, users, warehouses } from '@/mock/data'
import type { Supplier } from '@/types'

const cooperationOptions = [
  { label: '合作中', value: '合作中' },
  { label: '暂停合作', value: '暂停合作' },
]
const changeOptions = [
  { label: '已生效', value: '已生效' },
  { label: '变更中', value: '变更中' },
]
const buyerOptions = users.filter((u) => u.role === '采购').map((u) => ({ label: u.realName, value: u.realName }))
const userOptions = users.map((u) => ({ label: u.realName, value: u.realName }))
const warehouseOptions = warehouses.map((w) => ({ label: w.name, value: w.name }))

const config: CrudPageConfig = {
  title: '供应商资料',
  description: '供应商档案、合作状态与对接信息',
  entityLabel: '供应商',
  moduleKey: 'supplier',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '供应商全称', value: 'fullName' },
    { label: '供应商编码', value: 'code' },
    { label: '供应商简称', value: 'shortName' },
  ],
  keywordPlaceholder: '搜索供应商编码 / 全称 / 简称',
  filters: [
    { param: 'cooperation', label: '合作状态', type: 'select', options: cooperationOptions, width: 120 },
    { param: 'changeStatus', label: '变更状态', type: 'select', options: changeOptions, width: 120 },
    { param: 'buyer', label: '采购负责人', type: 'select', options: buyerOptions, width: 130 },
    { param: 'date', label: '创建时间', type: 'daterange' },
  ],
  columns: [
    { prop: 'code', label: '供应商编码', width: 140 },
    { prop: 'changeStatus', label: '变更状态', width: 90, slot: 'col-changeStatus' },
    { prop: 'fullName', label: '供应商全称', minWidth: 180 },
    { prop: 'shortName', label: '供应商简称', width: 120 },
    { prop: 'cooperation', label: '合作状态', width: 100, slot: 'col-cooperation' },
    { prop: 'linkedUsers', label: '关联用户', width: 90, align: 'center', slot: 'col-linkedUsers' },
    { prop: 'warehouse', label: '供应商仓库', width: 130 },
    { prop: 'feishuGroup', label: '飞书对接群', width: 150 },
    { prop: 'buyer', label: '采购负责人', width: 100 },
    { prop: 'auditor', label: '审厂人', width: 90 },
    { prop: 'contact', label: '联系人', width: 90 },
    { prop: 'phone', label: '手机号', width: 120 },
    { prop: 'email', label: '邮箱', minWidth: 160 },
    { prop: 'createdAt', label: '创建时间', width: 150, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 150, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 90 },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'code', label: '供应商编码', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'fullName', label: '供应商全称', required: true },
        { prop: 'shortName', label: '供应商简称', required: true },
        { prop: 'cooperation', label: '合作状态', type: 'select', options: cooperationOptions, required: true },
      ],
    },
    {
      title: '对接信息',
      fields: [
        { prop: 'warehouse', label: '供应商仓库', type: 'select', options: warehouseOptions },
        { prop: 'feishuGroup', label: '飞书对接群' },
        { prop: 'buyer', label: '采购负责人', type: 'select', options: buyerOptions.length ? buyerOptions : userOptions, required: true },
        { prop: 'auditor', label: '审厂人', type: 'select', options: userOptions },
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
  dialogWidth: 680,
  createDefaults: { changeStatus: '已生效', cooperation: '合作中', linkedUsers: 0 },
  generateOnCreate: {
    code: () => `SU${String(10000 + suppliers.length + 1).slice(1)}`,
  },
  deleteMessage: '确定删除该供应商吗？删除后关联的采购业务数据将失去供应商归属，此操作不可恢复。',
}

function showLinkedUsers(row: Supplier) {
  ElMessage.info(`「${row.shortName}」已关联 ${row.linkedUsers} 个系统用户（明细下钻为原型预留入口）`)
}
</script>
