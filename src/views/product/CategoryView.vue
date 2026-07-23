<template>
  <CrudPage :config="config" :api="categoryApi">
    <template #col-level="{ row }">
      <StatusBadge :type="row.level === 1 ? 'primary' : 'info'" :label="row.level === 1 ? '一级分类' : '二级分类'" />
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { categoryApi } from '@/mock'
import { categories } from '@/mock/data'

const levelOptions = [
  { label: '一级分类', value: '1' },
  { label: '二级分类', value: '2' },
]

const parentOptions = categories
  .filter((c) => c.level === 1)
  .map((c) => ({ label: c.name, value: c.name }))

const config: CrudPageConfig = {
  title: '分类管理',
  description: '产品分类体系，支持多级父子结构',
  entityLabel: '分类',
  moduleKey: 'category',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '分类名称', value: 'name' },
    { label: '分类编码', value: 'code' },
  ],
  keywordPlaceholder: '搜索分类名称 / 编码',
  filters: [{ param: 'type', label: '分类层级', type: 'select', options: levelOptions, width: 120 }],
  columns: [
    { prop: 'name', label: '分类名称', minWidth: 140 },
    { prop: 'code', label: '分类编码', width: 120 },
    { prop: 'level', label: '层级', width: 100, slot: 'col-level' },
    { prop: 'parentName', label: '上级分类', width: 110 },
    { prop: 'description', label: '描述', minWidth: 150 },
    { prop: 'status', label: '状态', width: 90, format: 'status' },
    { prop: 'createdAt', label: '创建时间', width: 150, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 150, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 90 },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'name', label: '分类名称', required: true },
        { prop: 'code', label: '分类编码', required: true, placeholder: '如 BRD010001', disabledOnEdit: true },
        {
          prop: 'parentName',
          label: '上级分类（留空为一级分类）',
          type: 'select',
          options: [{ label: '无（一级分类）', value: '-' }, ...parentOptions],
        },
        { prop: 'description', label: '描述' },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 600,
  createDefaults: { level: 2, parentId: null },
  deleteMessage: '确定删除该分类吗？删除后其下级分类与关联产品的分类归属将失效，且不可恢复。',
}
</script>
