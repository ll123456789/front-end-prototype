<template>
  <CrudPage :config="config" :api="logisticsApi">
    <template #col-cooperation="{ row }">
      <StatusBadge :type="row.cooperation === '正常合作' ? 'success' : 'warning'" :label="row.cooperation" />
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
import { logisticsApi } from '@/mock'
import { logisticsList, users } from '@/mock/data'
import type { Logistics } from '@/types'

const cooperationOptions = [
  { label: '正常合作', value: '正常合作' },
  { label: '暂停合作', value: '暂停合作' },
]
const trackOptions = ['17 TRACK', 'AfterShip', '官方 API'].map((v) => ({ label: v, value: v }))
const userOptions = users.map((u) => ({ label: u.realName, value: u.realName }))

const config: CrudPageConfig = {
  title: '物流商资料',
  description: '物流商档案、轨迹平台与对接信息',
  entityLabel: '物流商',
  moduleKey: 'logistics',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '物流商全称', value: 'fullName' },
    { label: '物流商编码', value: 'code' },
    { label: '物流商简称', value: 'shortName' },
  ],
  keywordPlaceholder: '搜索物流商编码 / 全称 / 简称',
  filters: [
    { param: 'cooperation', label: '合作状态', type: 'select', options: cooperationOptions, width: 120 },
    { param: 'owner', label: '物流负责人', type: 'select', options: userOptions, width: 130 },
    { param: 'trackPlatform', label: '物流轨迹平台', type: 'select', options: trackOptions, width: 140 },
  ],
  columns: [
    { prop: 'code', label: '物流商编码', width: 130 },
    { prop: 'fullName', label: '物流商全称', minWidth: 180 },
    { prop: 'shortName', label: '物流商简称', width: 110 },
    { prop: 'cooperation', label: '合作状态', width: 100, slot: 'col-cooperation' },
    { prop: 'linkedUsers', label: '关联用户', width: 90, align: 'center', slot: 'col-linkedUsers' },
    { prop: 'owner', label: '物流负责人', width: 100 },
    { prop: 'trackPlatform', label: '物流轨迹平台', width: 120 },
    { prop: 'feishuGroup', label: '飞书对接群', width: 150 },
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
        { prop: 'code', label: '物流商编码', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'fullName', label: '物流商全称', required: true },
        { prop: 'shortName', label: '物流商简称', required: true },
        { prop: 'cooperation', label: '合作状态', type: 'select', options: cooperationOptions, required: true },
      ],
    },
    {
      title: '对接信息',
      fields: [
        { prop: 'owner', label: '物流负责人', type: 'select', options: userOptions },
        { prop: 'trackPlatform', label: '物流轨迹平台', type: 'select', options: trackOptions },
        { prop: 'feishuGroup', label: '飞书对接群', full: true },
      ],
    },
    {
      title: '联系方式',
      fields: [
        { prop: 'contact', label: '联系人' },
        { prop: 'phone', label: '手机号' },
        { prop: 'email', label: '邮箱' },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 680,
  createDefaults: { cooperation: '正常合作', linkedUsers: 0 },
  generateOnCreate: {
    code: () => `LG${String(10000 + logisticsList.length + 1).slice(1)}`,
  },
}

function showLinkedUsers(row: Logistics) {
  ElMessage.info(`「${row.shortName}」已关联 ${row.linkedUsers} 个系统用户（明细下钻为原型预留入口）`)
}
</script>
