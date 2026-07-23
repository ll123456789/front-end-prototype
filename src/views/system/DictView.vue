<template>
  <CrudPage :config="config" :api="dictApi" />
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { dictApi } from '@/mock'
import { dictItems } from '@/mock/data'

const dictCodeOptions = [...new Set(dictItems.map((d) => d.dictCode))].map((code) => ({
  label: code,
  value: code,
}))

const config: CrudPageConfig = {
  title: '字典管理',
  description: '系统数据字典统一维护：仓库类型、账户类型、付款条件等',
  entityLabel: '字典项',
  keywordOptions: [
    { label: '字典名称', value: 'dictName' },
    { label: '字典编码', value: 'dictCode' },
    { label: '字典项名称', value: 'itemName' },
    { label: '字典项编码', value: 'itemCode' },
  ],
  keywordPlaceholder: '搜索字典编码 / 名称 / 项名',
  filters: [{ param: 'dictCode', label: '字典编码', type: 'select', options: dictCodeOptions, width: 180 }],
  columns: [
    { prop: 'dictCode', label: '字典编码', width: 150 },
    { prop: 'dictName', label: '字典名称', width: 110 },
    { prop: 'itemCode', label: '字典项编码', width: 120 },
    { prop: 'itemName', label: '字典项名称', minWidth: 130 },
    { prop: 'sort', label: '排序', width: 70, align: 'center' },
    { prop: 'status', label: '使用状态', width: 100, format: 'status' },
    { prop: 'remark', label: '备注', minWidth: 110 },
  ],
  formGroups: [
    {
      title: '字典分组',
      fields: [
        { prop: 'dictCode', label: '字典编码', required: true, placeholder: '如 WORKSHOPTYPE' },
        { prop: 'dictName', label: '字典名称', required: true },
      ],
    },
    {
      title: '字典项明细',
      fields: [
        { prop: 'itemCode', label: '字典项编码', required: true },
        { prop: 'itemName', label: '字典项名称', required: true },
        { prop: 'sort', label: '排序', type: 'number' },
        { prop: 'remark', label: '备注', type: 'textarea' },
      ],
    },
  ],
  detailGroups: [],
  detailRouteName: 'DictDetail',
  dialogWidth: 600,
  deleteMessage: '确定删除该字典项吗？引用该字典项的业务数据可能受到影响，此操作不可恢复。',
}
</script>
