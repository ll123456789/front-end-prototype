<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="attributeApi"
      @create="openCreate"
      @edit="openEdit"
    >
      <!-- 状态列：Switch 直接切换启用/停用 -->
      <template #col-status="{ row }">
        <el-switch
          :model-value="row.status === 'enabled'"
          @change="handleToggle(row)"
        />
      </template>
    </CrudPage>

    <!-- 添加 / 编辑属性 -->
    <AttributeFormDialog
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
import { attributeApi } from '@/mock'
import type { Attribute } from '@/types'
import AttributeFormDialog from './AttributeFormDialog.vue'

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '属性管理',
  description: '产品属性与属性值维护',
  entityLabel: '属性',
  moduleKey: 'attribute',
  customForm: true,
  keywordLabel: '属性',
  keywordPlaceholder: '搜索属性名称，如颜色、尺码',
  filters: [
    {
      param: 'status',
      label: '状态',
      type: 'select',
      options: [
        { label: '启用', value: 'enabled' },
        { label: '停用', value: 'disabled' },
      ],
      width: 110,
    },
  ],
  columns: [
    { prop: 'name', label: '属性', width: 120 },
    { prop: 'values', label: '属性值名称-属性值简码', minWidth: 280 },
    { prop: 'status', label: '状态', width: 100, format: 'status' },
    { prop: 'createdAt', label: '创建时间', width: 180, format: 'datetime' },
    { prop: 'updatedAt', label: '最近更新时间', width: 180, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 100 },
  ],
  formGroups: [],
  detailGroups: [],
}

// ---------------- 新增 / 编辑 ----------------
const formVisible = ref(false)
const editingId = ref<number | null>(null)
const editingRow = ref<Attribute | null>(null)
const submitting = ref(false)

function openCreate() {
  editingId.value = null
  editingRow.value = null
  formVisible.value = true
}

function openEdit(row: Attribute) {
  editingId.value = row.id
  editingRow.value = row
  formVisible.value = true
}

async function handleSubmit(payload: { name: string; values: string; status: 'enabled' | 'disabled' }) {
  submitting.value = true
  try {
    if (editingId.value) {
      await attributeApi.update(editingId.value, payload)
      ElMessage.success('保存成功')
    } else {
      await attributeApi.create(payload as any)
      ElMessage.success('新增成功')
    }
    formVisible.value = false
    crudRef.value?.loadData()
  } finally {
    submitting.value = false
  }
}

async function handleToggle(row: Attribute) {
  const item = await attributeApi.toggleStatus(row.id)
  ElMessage.success(item.status === 'enabled' ? '已启用' : '已停用')
  crudRef.value?.loadData()
}
</script>
