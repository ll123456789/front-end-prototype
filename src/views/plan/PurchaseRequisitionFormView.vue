<template>
  <div>
<!-- 顶部标题 + 操作 -->
  <div class="flex items-center justify-between mb-4">
    <h1 class="text-lg font-semibold text-gray-900">{{ isEdit ? '编辑补货需求单' : '添加补货需求单' }}</h1>
    <div class="flex items-center gap-2">
      <el-button :loading="saving" type="primary" @click="onSubmit('draft')">{{ isEdit ? '保存' : '保存为草稿' }}</el-button>
      <el-button v-if="!isEdit" :loading="saving" type="primary" plain @click="onSubmit('submit')">保存并提交</el-button>
      <el-button v-if="isEdit" :loading="saving" type="primary" plain @click="onSubmit('submit')">保存并重新提交</el-button>
      <el-button @click="onCancel">取消</el-button>
    </div>
  </div>

    <!-- 单据头部 -->
    <div class="bg-white rounded-lg border border-gray-200 p-5 mb-3">
      <h4 class="detail-section-title">单据信息</h4>
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px" label-position="right" class="mt-3">
        <div class="grid grid-cols-12 gap-x-4 gap-y-2">
          <el-form-item label="申请理由" prop="applyReason" class="col-span-4">
            <el-select v-model="form.applyReason" placeholder="请选择" filterable allow-create class="!w-full">
              <el-option v-for="r in applyReasonOptions" :key="r" :label="r" :value="r" />
            </el-select>
          </el-form-item>
          <el-form-item label="单据负责人" prop="docOwner" class="col-span-3">
            <el-select v-model="form.docOwner" placeholder="请选择" filterable class="!w-full">
              <el-option v-for="opt in docOwnerOptions" :key="opt" :label="opt" :value="opt" />
            </el-select>
          </el-form-item>
          <el-form-item label="单据备注" class="col-span-5">
            <el-input v-model="form.remark" placeholder="请输入" />
          </el-form-item>
          <el-form-item label="附件" class="col-span-12">
            <el-upload
              v-model:file-list="attachments"
              :auto-upload="false"
              :show-file-list="true"
              :limit="5"
              list-type="text"
              multiple
              class="!w-full"
            >
              <el-button :icon="Upload" plain>上传附件</el-button>
            </el-upload>
          </el-form-item>
        </div>
      </el-form>
    </div>

    <!-- 商品明细 -->
    <div class="bg-white rounded-lg border border-gray-200 px-5 pb-5">
      <div class="flex items-center justify-between py-3">
        <h4 class="detail-section-title">商品明细</h4>
        <div class="flex items-center gap-2">
          <el-button type="primary" :icon="Plus" @click="openProductPicker">添加产品</el-button>
          <el-button :disabled="!selectedItemKeys.length" :icon="Delete" @click="batchRemoveItems">批量移除</el-button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <el-table
          v-loading="loading"
          :data="items"
          size="small"
          :header-cell-style="{ background: '#f9fafb' }"
          row-key="rowKey"
          show-summary
          :summary-method="summaryMethod"
          @selection-change="onItemSelectionChange"
          style="min-width: 1400px"
        >
          <el-table-column type="selection" width="44" align="center" />
          <el-table-column label="序号" width="60" align="center">
            <template #default="{ $index }">{{ $index + 1 }}</template>
          </el-table-column>
          <el-table-column label="图片" width="64" align="center">
            <template #default>
              <div class="w-10 h-10 mx-auto rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden">
                <el-icon :size="18"><Picture /></el-icon>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="SKU/中文品名" min-width="160">
            <template #default="{ row }">
              <div class="text-blue-600 leading-tight">{{ row.sku }}</div>
              <div class="text-gray-500 text-[12px] leading-tight">{{ row.skuName }}</div>
            </template>
          </el-table-column>
          <el-table-column label="SPU/中文款名" min-width="140">
            <template #default="{ row }">
              <div class="text-blue-600 leading-tight">{{ row.spu }}</div>
              <div class="text-gray-500 text-[12px] leading-tight">{{ row.spuName }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="materialCode" label="物料编码" width="120" />
          <el-table-column prop="category" label="分类" width="100" />
          <el-table-column prop="brand" label="品牌" width="100" />
          <el-table-column label="申请补货量" width="140" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.applyQty"
                :min="0"
                :controls="false"
                size="small"
                class="!w-full text-right"
                @change="(v: number | undefined) => onApplyQtyChange(row, v ?? 0)"
              />
            </template>
          </el-table-column>
          <el-table-column label="单箱数量" width="120" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.boxQty"
                :min="1"
                :controls="false"
                size="small"
                class="!w-full text-right"
                @change="(v: number | undefined) => onBoxQtyChange(row, v ?? 1)"
              />
            </template>
          </el-table-column>
          <el-table-column label="箱数" width="120" align="right">
            <template #default="{ row }">
              <el-tooltip placement="top" :disabled="!ratioOf(row)">
                <template #content>
                  箱数 = 申请补货量 / 单箱数量 = {{ row.applyQty }} / {{ row.boxQty }} ≈ {{ ratioOf(row) }}
                </template>
                <el-input-number
                  v-model="row.boxCount"
                  :min="1"
                  :controls="false"
                  size="small"
                  class="!w-full text-right"
                  @change="(v: number | undefined) => onBoxCountChange(row, v ?? 1)"
                />
              </el-tooltip>
              <span v-if="ratioOf(row)" class="ml-1 px-1.5 py-0.5 rounded text-[11px] bg-amber-100 text-amber-700">
                {{ ratioOf(row) }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="期望交货时间" width="170">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.expectedDeliveryDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="选择日期"
                size="small"
                class="!w-full"
              />
              <span class="ml-1 text-xs text-blue-500 cursor-pointer hover:underline" @click="batchSetDate(row)">批量</span>
            </template>
          </el-table-column>
          <el-table-column label="采购负责人" width="120">
            <template #default="{ row }">
              <el-select v-model="row.buyer" placeholder="请选择" size="small" filterable class="!w-full">
                <el-option v-for="opt in buyerOptions" :key="opt" :label="opt" :value="opt" />
              </el-select>
            </template>
          </el-table-column>
          <el-table-column label="标签资料" width="80" align="center">
            <template #default="{ row }">
              <el-icon :size="18" class="text-blue-500 cursor-pointer hover:text-blue-700" @click="ElMessage.info('标签资料（原型预留）')">
                <Document />
              </el-icon>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="80" fixed="right" align="center">
            <template #default="{ $index }">
              <span class="op-btn-danger" @click="removeItem($index)">移除</span>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 选择商品弹窗 -->
    <el-dialog
      v-model="pickerVisible"
      title="选择补货商品"
      width="780"
      :close-on-click-modal="false"
      @closed="onPickerClosed"
    >
      <div class="flex items-center gap-2 mb-3">
        <el-input
          v-model="pickerKeyword"
          placeholder="搜索 SKU / 中文品名 / SPU"
          clearable
          class="!w-72"
          @keyup.enter="reloadPicker"
        >
          <template #prefix>
            <el-icon :size="14" class="text-gray-400"><Search /></el-icon>
          </template>
        </el-input>
        <el-select v-model="pickerCategory" placeholder="分类" clearable filterable class="!w-32" @change="reloadPicker">
          <el-option v-for="c in pickerCategories" :key="c" :label="c" :value="c" />
        </el-select>
        <el-select v-model="pickerBrand" placeholder="品牌" clearable filterable class="!w-32" @change="reloadPicker">
          <el-option v-for="b in pickerBrands" :key="b" :label="b" :value="b" />
        </el-select>
        <el-button @click="resetPickerFilter">重置</el-button>
        <el-button type="primary" plain @click="autoPickAll">一键加入</el-button>
      </div>
      <el-table
        ref="pickerTableRef"
        :data="pickerRows"
        size="small"
        :header-cell-style="{ background: '#f9fafb' }"
        row-key="id"
        height="380"
        @selection-change="onPickerSelectionChange"
      >
        <el-table-column type="selection" width="44" align="center" />
        <el-table-column label="图片" width="64" align="center">
          <template #default>
            <div class="w-10 h-10 mx-auto rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden">
              <el-icon :size="18"><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="SKU" prop="sku" width="120" />
        <el-table-column label="中文品名" prop="nameCn" min-width="160" />
        <el-table-column label="物料编码" prop="materialCode" width="130" />
        <el-table-column label="分类" prop="category" width="100" />
        <el-table-column label="品牌" prop="brand" width="100" />
        <el-table-column label="参考成本(¥)" width="120" align="right">
          <template #default="{ row }">
            {{ row.purchaseCost != null ? Number(row.purchaseCost).toFixed(2) : '—' }}
          </template>
        </el-table-column>
      </el-table>
      <template #footer>
        <el-button @click="pickerVisible = false">取消</el-button>
        <el-button type="primary" :disabled="!pickerSelection.length" @click="confirmPicker">
          添加选中的 {{ pickerSelection.length }} 个商品
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Delete,
  Document,
  Picture,
  Plus,
  Search,
  Upload,
} from '@element-plus/icons-vue'
import { ElMessage, type FormInstance, type UploadUserFile } from 'element-plus'
import { productApi, purchaseRequisitionApi } from '@/mock'
import { purchaseRequisitions, products, suppliers } from '@/mock/data'
import type {
  Product,
  PurchaseRequisition,
  PurchaseRequisitionAttachment,
  PurchaseRequisitionItem,
  PurchaseRequisitionStatus,
} from '@/types'
import { ensureTab, removeTab } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()

const formRef = ref<FormInstance>()
const saving = ref(false)
const loading = ref(false)

const editId = computed(() => {
  const v = route.params.id
  return v ? Number(v) : null
})
const isEdit = computed(() => editId.value !== null && route.path.includes('/edit'))

const applyReasonOptions = ['提前备货', '补安全库存', '大促备货', '新品首批下单', '替代缺货 SKU', '客户指定补货', '补货至目标库存', '季节性备货']
const docOwnerOptions = ['艾丰贤', '陈青梅', '王芳', '李云', '邓超']
const buyerOptions = ['艾丰贤', '周凯', '何俊', '李云', '邓超', '陈青梅', '孙浩']

const form = reactive({
  applyReason: '',
  docOwner: '',
  remark: '',
})

const rules = {
  applyReason: [{ required: true, message: '请填写或选择申请理由', trigger: 'change' }],
  docOwner: [{ required: true, message: '请选择单据负责人', trigger: 'change' }],
}

const attachments = ref<UploadUserFile[]>([])

interface EditableItem extends PurchaseRequisitionItem {
  /** 行 key（用于表格 rowKey） */
  rowKey: string
}

let itemSeq = 0
function nextRowKey() {
  itemSeq += 1
  return `NEW-${Date.now()}-${itemSeq}`
}

const items = ref<EditableItem[]>([])
const selectedItemKeys = ref<string[]>([])

function onItemSelectionChange(rows: EditableItem[]) {
  selectedItemKeys.value = rows.map((r) => r.rowKey)
}

function onApplyQtyChange(row: EditableItem, v: number) {
  if (v > 0 && row.boxQty > 0) {
    row.boxCount = Math.max(1, Math.ceil(v / row.boxQty))
  }
}

function onBoxQtyChange(row: EditableItem, v: number) {
  if (v > 0 && row.applyQty > 0) {
    row.boxCount = Math.max(1, Math.ceil(row.applyQty / v))
  }
}

function onBoxCountChange(_row: EditableItem, _v: number) {
  // 用户手动改箱数，不自动联动；仅在校验或保存时检查
}

function ratioOf(row: EditableItem): string {
  if (row.applyQty > 0 && row.boxQty > 0) {
    const r = row.applyQty / row.boxQty
    return r.toFixed(1)
  }
  return ''
}

function summaryMethod(param: { columns: any[]; data: EditableItem[] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 1) return '合计'
    if (col.label === '申请补货量') {
      return data.reduce((s, r) => s + (Number(r.applyQty) || 0), 0).toString()
    }
    if (col.label === '箱数') {
      return data.reduce((s, r) => s + (Number(r.boxCount) || 0), 0).toString()
    }
    return ''
  })
}

function batchRemoveItems() {
  if (!selectedItemKeys.value.length) {
    ElMessage.warning('请先勾选要移除的商品行')
    return
  }
  items.value = items.value.filter((it) => !selectedItemKeys.value.includes(it.rowKey))
  selectedItemKeys.value = []
}

function removeItem(index: number) {
  items.value.splice(index, 1)
}

function batchSetDate(source: EditableItem) {
  if (!source.expectedDeliveryDate) {
    ElMessage.warning('请先填写当前行的期望交货时间')
    return
  }
  for (const it of items.value) {
    if (it.rowKey !== source.rowKey) {
      it.expectedDeliveryDate = source.expectedDeliveryDate
    }
  }
  ElMessage.success('已批量填充所有商品行的期望交货时间')
}

// ---------- 商品选择弹窗 ----------
const pickerVisible = ref(false)
const pickerKeyword = ref('')
const pickerCategory = ref('')
const pickerBrand = ref('')
const pickerSelection = ref<Product[]>([])
const pickerTableRef = ref()

const pickerRows = ref<Product[]>([])
const pickerCategories = computed(() => Array.from(new Set(products.map((p) => p.category))).filter(Boolean))
const pickerBrands = computed(() => Array.from(new Set(products.map((p) => p.brand))).filter(Boolean))

function openProductPicker() {
  pickerVisible.value = true
  reloadPicker()
}

function reloadPicker() {
  const kw = pickerKeyword.value.trim().toLowerCase()
  pickerRows.value = products.filter((p) => {
    if (pickerCategory.value && p.category !== pickerCategory.value) return false
    if (pickerBrand.value && p.brand !== pickerBrand.value) return false
    if (!kw) return true
    return (
      p.sku.toLowerCase().includes(kw) ||
      p.nameCn.toLowerCase().includes(kw) ||
      p.spu.toLowerCase().includes(kw) ||
      p.materialCode.toLowerCase().includes(kw)
    )
  })
}

function resetPickerFilter() {
  pickerKeyword.value = ''
  pickerCategory.value = ''
  pickerBrand.value = ''
  reloadPicker()
}

function autoPickAll() {
  if (!pickerRows.value.length) {
    ElMessage.warning('当前筛选结果为空')
    return
  }
  // 选中全部当前筛选结果
  pickerTableRef.value?.clearSelection?.()
  pickerRows.value.forEach((row) => pickerTableRef.value?.toggleRowSelection?.(row, true))
}

function onPickerSelectionChange(rows: Product[]) {
  pickerSelection.value = rows
}

function confirmPicker() {
  // 过滤掉已在明细行中的 SKU
  const existingSkus = new Set(items.value.map((i) => i.sku))
  const toAdd = pickerSelection.value.filter((p) => !existingSkus.has(p.sku))
  const skipped = pickerSelection.value.length - toAdd.length
  for (const p of toAdd) {
    items.value.push({
      rowKey: nextRowKey(),
      sku: p.sku,
      skuName: p.nameCn,
      spu: p.spu,
      spuName: p.nameCn,
      materialCode: p.materialCode,
      category: p.category,
      brand: p.brand,
      applyQty: 0,
      purchasedQty: 0,
      boxQty: p.boxQty || 10,
      boxCount: 1,
      expectedDeliveryDate: '',
      buyer: form.docOwner || '艾丰贤',
      productRemark: '',
      tagInfo: '',
    })
  }
  pickerVisible.value = false
  if (toAdd.length) {
    ElMessage.success(`已添加 ${toAdd.length} 个商品${skipped ? `（${skipped} 个已存在已跳过）` : ''}`)
  } else if (skipped) {
    ElMessage.warning('所选商品均已在明细行中，无需重复添加')
  }
}

function onPickerClosed() {
  pickerKeyword.value = ''
  pickerCategory.value = ''
  pickerBrand.value = ''
  pickerSelection.value = []
}

// ---------- 预填 ----------
async function loadDefaults() {
  loading.value = true
  try {
    if (isEdit.value && editId.value) {
      const found = await purchaseRequisitionApi.getById(editId.value)
      if (!found) {
        ElMessage.error('未找到该补货需求单')
        onCancel()
        return
      }
      form.applyReason = found.applyReason
      form.docOwner = found.docOwner
      form.remark = found.remark ?? ''
      attachments.value = (found.attachments ?? []).map((a: PurchaseRequisitionAttachment, idx: number) => ({
        name: a.name,
        url: '',
        status: 'success' as const,
        uid: idx,
      }))
      items.value = (found.items ?? []).map((it: PurchaseRequisitionItem) => ({
        ...it,
        rowKey: nextRowKey(),
      }))
    } else if (!items.value.length) {
      // 默认带入两行示例，方便用户看到完整表单
      const demoSkus = ['HLA-1', 'HLA-2']
      demoSkus.forEach((sku) => {
        const p = products.find((x) => x.sku === sku)
        if (!p) return
        items.value.push({
          rowKey: nextRowKey(),
          sku: p.sku,
          skuName: p.nameCn,
          spu: p.spu,
          spuName: p.nameCn,
          materialCode: p.materialCode,
          category: p.category,
          brand: p.brand,
          applyQty: 39,
          purchasedQty: 0,
          boxQty: p.boxQty || 10,
          boxCount: 4,
          expectedDeliveryDate: '',
          buyer: '艾丰贤',
          productRemark: '',
          tagInfo: '',
        })
      })
    }
  } finally {
    loading.value = false
  }
}

async function onSubmit(action: 'draft' | 'submit') {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) {
    ElMessage.warning('请补齐表单中的必填项')
    return
  }
  if (!items.value.length) {
    ElMessage.warning('请至少添加 1 个补货商品')
    return
  }
  // 校验商品行的必填项
  const invalid = items.value.find((it) => !it.applyQty || it.applyQty <= 0)
  if (invalid) {
    ElMessage.warning(`SKU「${invalid.sku}」的申请补货量必须大于 0`)
    return
  }
  saving.value = true
  try {
    const now = new Date().toISOString()
    const itemsPayload = items.value.map(({ rowKey: _rk, ...rest }) => rest)
    if (isEdit.value && editId.value) {
      // 编辑模式：根据当前状态决定更新后的状态
      const original = await purchaseRequisitionApi.getById(editId.value)
      if (!original) throw new Error('单据不存在')
      const originalStatus = original.docStatus
      // 已退回 → 保存后回到「草稿」；保存并提交 → 直接回到「待审批」；其他状态仅保存头部
      const nextStatus: PurchaseRequisitionStatus =
        action === 'submit'
          ? '待审批'
          : originalStatus === '已退回'
            ? '草稿'
            : originalStatus
      const updated = await purchaseRequisitionApi.update(editId.value, {
        applyReason: form.applyReason,
        docOwner: form.docOwner,
        buyer: itemsPayload[0]?.buyer || form.docOwner,
        remark: form.remark,
        attachments: attachments.value.map((f) => ({
          name: f.name,
          size: typeof f.size === 'number' ? `${Math.ceil(f.size / 1024)} KB` : undefined,
          uploadedAt: now.slice(0, 19).replace('T', ' '),
          operator: form.docOwner,
        })),
        items: itemsPayload,
        logs: [
          ...original.logs,
          {
            operatedAt: now.slice(0, 19).replace('T', ' '),
            terminal: '业务系统',
            operator: form.docOwner || '系统用户',
            action: action === 'submit' ? '提交' : '保存',
            detail: `补货需求单号【${original.billNo}】${action === 'submit' ? '提交' : '保存'}, 单据状态为【${nextStatus}】`,
          },
        ],
      } as any)
      // 如果状态变化需单独 setDocStatus
      if (nextStatus !== originalStatus) {
        await purchaseRequisitionApi.setDocStatus?.(editId.value, nextStatus)
      }
      ElMessage.success(action === 'submit' ? '已重新提交，流转至「待审批」' : '已保存')
      router.replace(`/plan/purchase-requisition/${updated.id}`)
    } else {
      // 新建模式
      const billNo = generateBillNo()
      const status: PurchaseRequisitionStatus = action === 'submit' ? '待审批' : '草稿'
      const payload: Omit<PurchaseRequisition, 'id' | 'createdAt'> = {
        billNo,
        docStatus: status,
        applyReason: form.applyReason,
        docOwner: form.docOwner,
        buyer: itemsPayload[0]?.buyer || form.docOwner,
        remark: form.remark,
        attachments: attachments.value.map((f) => ({
          name: f.name,
          size: typeof f.size === 'number' ? `${Math.ceil(f.size / 1024)} KB` : undefined,
          uploadedAt: now.slice(0, 19).replace('T', ' '),
          operator: form.docOwner,
        })),
        items: itemsPayload,
        logs: [
          {
            operatedAt: now.slice(0, 19).replace('T', ' '),
            terminal: '业务系统',
            operator: form.docOwner || '系统用户',
            action: action === 'submit' ? '提交' : '保存',
            detail: `补货需求单号【${billNo}】${action === 'submit' ? '提交' : '保存为草稿'}, 单据状态为【${status}】`,
          },
        ],
        status: 'enabled',
        createdBy: form.docOwner || '系统用户',
        updatedAt: now,
        updatedBy: form.docOwner || '系统用户',
      }
      const created = await purchaseRequisitionApi.create(payload as any)
      ElMessage.success(action === 'submit' ? '提交成功，已流转至「待审批」' : '已保存为草稿')
      ensureTab(`/plan/purchase-requisition/${created.id}`, `补货需求单 - ${billNo}`)
      router.replace(`/plan/purchase-requisition/${created.id}`)
    }
  } catch (err) {
    console.error(err)
    ElMessage.error('保存失败：' + (err instanceof Error ? err.message : '未知错误'))
  } finally {
    saving.value = false
  }
}

function generateBillNo() {
  const max = purchaseRequisitions
    .map((r) => r.billNo)
    .filter((b) => /^PP\d{9}$/.test(b))
    .map((b) => Number(b.slice(2)))
    .reduce((m, n) => Math.max(m, n), 251125000)
  return `PP${String(max + 1).padStart(9, '0')}`
}

function onCancel() {
  const cur = route.fullPath
  const next = removeTab(cur)
  router.push(next ?? '/plan/purchase-requisition')
}

onMounted(loadDefaults)
</script>

<style scoped>
.detail-section-title {
  @apply text-sm font-semibold text-gray-800 mb-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
</style>