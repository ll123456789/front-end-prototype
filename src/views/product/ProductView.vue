<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="productApi"
      @create="openCreate"
      @edit="openEdit"
      @detail="openDetail"
    />

    <!-- 添加 / 编辑 SKU（多页签大弹窗） -->
    <SkuFormDialog
      v-model="formVisible"
      :editing-id="editingId"
      :initial="editingRow"
      :submitting="submitting"
      @submit="handleSubmit"
    />

    <!-- SKU 详情（多页签大弹窗） -->
    <SkuDetailDialog
      v-model="detailVisible"
      :row="detailRow"
      @edit="editFromDetail"
      @copy="copyFromDetail"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { productApi } from '@/mock'
import type { Product } from '@/types'
import SkuFormDialog from './SkuFormDialog.vue'
import SkuDetailDialog from './SkuDetailDialog.vue'
import {
  brandOptions,
  categoryOptions,
  spuOptions,
  statusOptions,
  unitOptions,
  userOptions,
} from './skuOptions'

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '产品资料（SKU）',
  description: 'SKU 主数据：基础、采购、物流、财务、图片与合规认证信息',
  entityLabel: 'SKU',
  customForm: true,
  customDetail: true,
  // 清单：SKU / 中文品名 / 物料编码 合并综合搜索
  keywordLabel: '综合搜索',
  keywordPlaceholder: '搜索 SKU / 中文品名 / 物料编码',
  filters: [
    { param: 'spu', label: 'SPU', type: 'select', options: spuOptions, width: 200 },
    { param: 'category', label: '分类', type: 'select', options: categoryOptions, width: 130 },
    { param: 'unit', label: '单位', type: 'select', options: unitOptions, width: 100 },
    { param: 'brand', label: '品牌', type: 'select', options: brandOptions, width: 130 },
    { param: 'status', label: '状态', type: 'select', options: statusOptions, width: 100 },
    { param: 'owner', label: '产品负责人', type: 'select', options: userOptions, width: 130 },
  ],
  columns: [
    { prop: 'image', label: '产品图片', width: 70, format: 'image' },
    { prop: 'sku', label: 'SKU', width: 120 },
    { prop: 'spu', label: 'SPU', width: 100 },
    { prop: 'nameCn', label: '中文品名', minWidth: 150 },
    { prop: 'materialCode', label: '物料编码', width: 110 },
    { prop: 'nameEn', label: '英文品名', minWidth: 170 },
    { prop: 'category', label: '分类', width: 100 },
    { prop: 'unit', label: '单位', width: 60, align: 'center' },
    { prop: 'brand', label: '品牌', width: 100 },
    { prop: 'status', label: '状态', width: 80, format: 'status' },
    { prop: 'owner', label: '产品负责人', width: 100 },
  ],
  formGroups: [],
  detailGroups: [],
  deleteMessage: '确定删除该 SKU 吗？已被业务单据引用的 SKU 删除后可能影响历史数据，此操作不可恢复。',
}

// ---------------- 新增 / 编辑 ----------------
const formVisible = ref(false)
const editingId = ref<number | null>(null)
const editingRow = ref<Partial<Product> | null>(null)
const submitting = ref(false)

function openCreate() {
  editingId.value = null
  editingRow.value = null
  formVisible.value = true
}

function openEdit(row: Product) {
  editingId.value = row.id
  editingRow.value = row
  formVisible.value = true
}

async function handleSubmit(payload: Record<string, any>, docStatus: 'draft' | 'submitted') {
  submitting.value = true
  try {
    payload.docStatus = docStatus
    if (editingId.value) {
      await productApi.update(editingId.value, payload)
      ElMessage.success(docStatus === 'draft' ? '已暂存' : '保存成功')
    } else {
      await productApi.create({ status: 'enabled', ...payload } as any)
      ElMessage.success(docStatus === 'draft' ? '已暂存为草稿' : '新增成功')
    }
    formVisible.value = false
    // 详情打开时同步刷新详情数据
    if (detailVisible.value && detailRow.value) {
      detailRow.value = (await productApi.getById(detailRow.value.id)) ?? null
    }
    crudRef.value?.loadData()
  } finally {
    submitting.value = false
  }
}

// ---------------- 详情 ----------------
const detailVisible = ref(false)
const detailRow = ref<Product | null>(null)

function openDetail(row: Product) {
  detailRow.value = row
  detailVisible.value = true
}

function editFromDetail(row: Product | null) {
  if (!row) return
  openEdit(row)
}

/** 复制：以当前 SKU 为模板打开新增表单（清空唯一标识字段） */
function copyFromDetail(row: Product | null) {
  if (!row) return
  const clone = JSON.parse(JSON.stringify(row)) as Partial<Product>
  delete clone.id
  clone.sku = ''
  clone.materialCode = ''
  editingId.value = null
  editingRow.value = clone
  detailVisible.value = false
  formVisible.value = true
  ElMessage.info('已复制当前 SKU 内容，请填写新的 SKU 与物料编码')
}
</script>
