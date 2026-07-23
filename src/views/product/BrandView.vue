<template>
  <CrudPage :config="config" :api="brandApi" />
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { brandApi } from '@/mock'
import { brands } from '@/mock/data'

const config: CrudPageConfig = {
  title: '品牌管理',
  description: '品牌档案维护',
  entityLabel: '品牌',
  moduleKey: 'brand',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '品牌名称', value: 'name' },
    { label: '品牌编码', value: 'code' },
    { label: '品牌域名', value: 'domain' },
  ],
  keywordPlaceholder: '搜索品牌名称 / 编码 / 域名',
  columns: [
    { prop: 'name', label: '品牌名称', minWidth: 130 },
    { prop: 'code', label: '品牌编码', width: 110 },
    { prop: 'domain', label: '品牌域名', minWidth: 160 },
    { prop: 'serviceEmail', label: '品牌售后邮箱', minWidth: 190 },
    { prop: 'status', label: '状态', width: 90, format: 'status' },
    { prop: 'createdAt', label: '创建时间', width: 150, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 150, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 90 },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'name', label: '品牌名称', required: true },
        { prop: 'code', label: '品牌编码', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'domain', label: '品牌域名', placeholder: '如 onlyone.press' },
        { prop: 'serviceEmail', label: '品牌售后邮箱', placeholder: '如 service@onlyone.press' },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 600,
  generateOnCreate: {
    code: () => `BRD${String(1000 + brands.length + 1)}`,
  },
}
</script>
