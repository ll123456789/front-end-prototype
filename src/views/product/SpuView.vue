<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="spuApi"
      @create="openCreate"
      @edit="openEdit"
    />

    <SpuFormDialog
      v-model="formVisible"
      :editing-id="editingId"
      :initial="editingRow"
      :submitting="submitting"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { spuApi } from '@/mock'
import type { Spu } from '@/types'
import SpuFormDialog from './SpuFormDialog.vue'
import { brandOptions, categoryOptions, userOptions } from './skuOptions'

const bizStatusOptions = [
  { label: '开发中', value: '开发中' },
  { label: '在售', value: '在售' },
  { label: '清仓', value: '清仓' },
  { label: '停售', value: '停售' },
]

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: 'SPU 管理',
  description: '标准产品单元主数据',
  entityLabel: 'SPU',
  moduleKey: 'spu',
  customForm: true,
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: 'SPU', value: 'spu' },
    { label: '中文款名', value: 'nameCn' },
    { label: '英文款名', value: 'nameEn' },
  ],
  keywordPlaceholder: '搜索 SPU / 中文款名 / 英文款名',
  filters: [
    { param: 'category', label: '分类', type: 'select', options: categoryOptions, width: 130 },
    { param: 'brand', label: '品牌', type: 'select', options: brandOptions, width: 130 },
    { param: 'bizStatus', label: '状态', type: 'select', options: bizStatusOptions, width: 110 },
    { param: 'owner', label: '产品负责人', type: 'select', options: userOptions, width: 130 },
  ],
  columns: [
    { prop: 'image', label: '商品图片', width: 70, format: 'image' },
    { prop: 'spu', label: 'SPU', width: 110 },
    { prop: 'nameCn', label: '中文款名', minWidth: 160 },
    { prop: 'nameEn', label: '英文款名', minWidth: 190 },
    { prop: 'category', label: '分类', width: 100 },
    { prop: 'brand', label: '品牌', width: 100 },
    { prop: 'bizStatus', label: '状态', width: 80 },
    { prop: 'developer', label: '开发人', width: 90 },
    { prop: 'owner', label: '产品负责人', width: 100 },
    { prop: 'shops', label: '分配店铺', minWidth: 170 },
  ],
  formGroups: [],
  detailGroups: [],
  operationWidth: 220,
}

const formVisible = ref(false)
const editingId = ref<number | null>(null)
const editingRow = ref<Partial<Spu> | null>(null)
const submitting = ref(false)

function openCreate() {
  editingId.value = null
  editingRow.value = null
  formVisible.value = true
}

function openEdit(row: Spu) {
  editingId.value = row.id
  editingRow.value = row
  formVisible.value = true
}

async function handleSubmit(payload: Record<string, any>) {
  submitting.value = true
  try {
    if (editingId.value) {
      await spuApi.update(editingId.value, payload)
      ElMessage.success('保存成功')
    } else {
      await spuApi.create({ status: 'enabled', ...payload } as any)
      ElMessage.success('新增成功')
    }
    formVisible.value = false
    crudRef.value?.loadData()
  } finally {
    submitting.value = false
  }
}
</script>
