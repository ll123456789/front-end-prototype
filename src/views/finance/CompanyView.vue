<template>
  <CrudPage :config="config" :api="companyApi" />
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { companyApi } from '@/mock'
import { companies } from '@/mock/data'

const config: CrudPageConfig = {
  title: '公司主体',
  description: '公司主体档案维护',
  entityLabel: '公司主体',
  moduleKey: 'company',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '公司全称', value: 'fullName' },
    { label: '公司编码', value: 'code' },
    { label: '公司简称', value: 'shortName' },
  ],
  keywordPlaceholder: '搜索公司编码 / 全称 / 简称',
  filters: [{ param: 'date', label: '创建时间', type: 'daterange' }],
  columns: [
    { prop: 'code', label: '公司编码', width: 120 },
    { prop: 'fullName', label: '公司全称', minWidth: 200 },
    { prop: 'shortName', label: '公司简称', width: 140 },
    { prop: 'nameEn', label: '英文名称', minWidth: 180 },
    { prop: 'status', label: '状态', width: 90, format: 'status' },
    { prop: 'creditCode', label: '统一社会信用代码', width: 180 },
    { prop: 'createdAt', label: '创建时间', width: 150, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 150, format: 'datetime' },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'code', label: '公司编码', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'fullName', label: '公司全称', required: true },
        { prop: 'shortName', label: '公司简称', required: true },
        { prop: 'nameEn', label: '英文名称' },
        { prop: 'creditCode', label: '统一社会信用代码', placeholder: '18 位统一社会信用代码', full: true },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 620,
  generateOnCreate: {
    code: () => `CO${String(10000 + companies.length + 1).slice(1)}`,
  },
}
</script>
