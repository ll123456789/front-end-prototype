<template>
  <div>
    <!-- 状态 Tab -->
    <div class="bg-white rounded-lg border border-gray-200 px-4 py-2 mb-3">
      <div class="flex flex-wrap items-center gap-6">
        <button
          v-for="tab in statusTabs"
          :key="tab.value"
          type="button"
          class="relative pb-1.5 text-sm transition-colors"
          :class="
            activeStatus === tab.value
              ? 'text-blue-600 font-medium'
              : 'text-gray-600 hover:text-gray-900'
          "
          @click="switchStatus(tab.value)"
        >
          {{ tab.label }}
          <span v-if="tab.value !== 'all' && (statusCounts[tab.value] ?? 0) > 0">({{ statusCounts[tab.value] }})</span>
          <span
            v-if="activeStatus === tab.value"
            class="absolute bottom-0 left-0 right-0 h-[2px] bg-blue-600 rounded-full"
          />
        </button>
      </div>
    </div>

    <!-- 筛选 -->
    <div class="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <el-input
          v-model="query.keyword"
          placeholder="补货需求单号"
          clearable
          class="!w-56 keyword-input"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon :size="14" class="text-gray-400"><Search /></el-icon>
          </template>
        </el-input>
        <el-input
          v-model="query.searchContent"
          placeholder="搜索内容"
          clearable
          class="!w-56"
          @keyup.enter="handleSearch"
        >
          <template #prefix>
            <el-icon :size="14" class="text-gray-400"><Search /></el-icon>
          </template>
        </el-input>
        <div class="flex items-center border border-[var(--el-border-color)] rounded-md overflow-hidden">
          <span class="px-3 text-sm text-gray-500 bg-gray-50 border-r border-[var(--el-border-color)] whitespace-nowrap leading-[30px]">
            创建时间
          </span>
          <el-date-picker
            v-model="createdRange"
            type="daterange"
            range-separator="→"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            class="!w-64 date-range-plain"
          />
        </div>
        <el-select v-model="query.docOwner" placeholder="单据负责人" clearable filterable class="!w-36">
          <el-option v-for="opt in docOwnerOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-select v-model="query.buyer" placeholder="采购负责人" clearable filterable class="!w-36">
          <el-option v-for="opt in buyerOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-select v-model="query.category" placeholder="分类" clearable filterable class="!w-32">
          <el-option v-for="opt in categoryOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-select v-model="query.brand" placeholder="品牌" clearable filterable class="!w-32">
          <el-option v-for="opt in brandOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
        <div class="ml-auto flex items-center gap-1">
          <el-tooltip content="刷新" placement="top">
            <button class="toolbar-icon-btn" @click="loadData">
              <el-icon :size="15"><Refresh /></el-icon>
            </button>
          </el-tooltip>
          <el-tooltip content="导出" placement="top">
            <button class="toolbar-icon-btn" @click="ElMessage.info('导出任务已提交（原型预留）')">
              <el-icon :size="15"><Download /></el-icon>
            </button>
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- 批量操作 -->
    <div class="flex items-center gap-3 mb-3">
      <el-button type="primary" @click="goCreate">
        <el-icon class="mr-1"><Plus /></el-icon>
        添加补货需求
      </el-button>
      <el-button :disabled="!selectedRows.length" @click="batchSubmit">批量提交</el-button>
      <el-button :disabled="!selectedRows.length" type="danger" plain @click="batchDelete">
        批量删除
      </el-button>
      <span v-if="selectedRows.length" class="text-sm text-gray-400">
        已选 <span class="text-gray-700 font-medium">{{ selectedRows.length }}</span> 条信息
      </span>
    </div>

    <!-- 表格 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        v-loading="loading"
        :data="rows"
        size="small"
        row-key="rowKey"
        :row-class-name="rowClassName"
        :span-method="spanMethod"
        :header-cell-style="{ background: '#f9fafb' }"
        @selection-change="selectedRows = $event"
      >
        <el-table-column type="selection" width="44" align="center" :selectable="selectable" />
        <el-table-column label="补货需求单号" width="130">
          <template #default="{ row }">
            <span v-if="row.kind === 'header'" class="font-semibold text-blue-600">{{ row.billNo }}</span>
            <span v-else class="text-red-500 cursor-pointer hover:underline" @click="openDetail(row.bill)">
              {{ row.billNo }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <StatusBadge v-if="row.kind === 'header'" :type="statusType(row.docStatus)" :label="row.docStatus" />
          </template>
        </el-table-column>
        <el-table-column label="图片" width="64" align="center">
          <template #default="{ row }">
            <div v-if="row.kind === 'item'" class="w-10 h-10 mx-auto rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden">
              <el-icon :size="18"><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="SKU/中文品名" min-width="160">
          <template #default="{ row }">
            <template v-if="row.kind === 'item'">
              <div class="text-blue-600 leading-tight">{{ row.sku }}</div>
              <div class="text-gray-500 text-[12px] leading-tight">{{ row.skuName }}</div>
            </template>
            <template v-else>
              <div class="text-gray-400 text-[12px]">申请理由：</div>
              <div class="text-gray-700">{{ row.applyReason }}</div>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="SPU/中文款名" min-width="140">
          <template #default="{ row }">
            <template v-if="row.kind === 'item'">
              <div class="text-blue-600 leading-tight">{{ row.spu }}</div>
              <div class="text-gray-500 text-[12px] leading-tight">{{ row.spuName }}</div>
            </template>
            <template v-else>
              <div class="text-gray-400 text-[12px]">单据负责人：</div>
              <div class="text-gray-700">{{ row.docOwner }}</div>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="物料编码" width="120">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.materialCode }}</span>
            <template v-else>
              <div class="text-gray-400 text-[12px]">创建人：</div>
              <div class="text-gray-700">{{ row.createdBy }}</div>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.category }}</span>
            <template v-else>
              <div class="text-gray-400 text-[12px]">创建时间：</div>
              <div class="text-gray-700">{{ formatDate(row.createdAt) }}</div>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="品牌" width="100">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.brand }}</span>
            <template v-else>
              <div class="text-gray-400 text-[12px]">单据备注：</div>
              <div class="text-gray-700">{{ row.remark || '—' }}</div>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="申请补货量" width="100" align="right">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.applyQty }}</span>
          </template>
        </el-table-column>
        <el-table-column label="已采购量" width="100" align="right">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.purchasedQty }}</span>
          </template>
        </el-table-column>
        <el-table-column label="单箱数量" width="90" align="right">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.boxQty }}</span>
          </template>
        </el-table-column>
        <el-table-column label="箱数" width="80" align="right">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.boxCount }}</span>
          </template>
        </el-table-column>
        <el-table-column label="期望交货时间" width="130">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.expectedDeliveryDate || '—' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="采购负责人" width="100">
          <template #default="{ row }">
            <span v-if="row.kind === 'item'">{{ row.buyer }}</span>
          </template>
        </el-table-column>
        <el-table-column label="关联采购订单" width="160">
          <template #default="{ row }">
            <template v-if="row.kind === 'item'">
              <span v-if="row.relatedPo" class="text-blue-600 cursor-pointer hover:underline">{{ row.relatedPo }}</span>
              <span v-else>—</span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="标签资料" width="80" align="center">
          <template #default="{ row }">
            <template v-if="row.kind === 'item'">
              <el-icon v-if="row.tagInfo" :size="18" class="text-blue-500 cursor-pointer hover:text-blue-700" @click="ElMessage.info(`查看标签资料：${row.tagInfo}（原型预留）`)">
                <Document />
              </el-icon>
              <span v-else>—</span>
            </template>
          </template>
        </el-table-column>
      </el-table>
      <div class="flex justify-end px-4 py-3 border-t border-gray-100">
        <el-pagination
          :current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="total, prev, pager, next, jumper"
          background
          small
          @current-change="(p: number) => { page = p; loadData() }"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Document, Download, Picture, Plus, Refresh, Search } from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import StatusBadge from '@/components/StatusBadge.vue'
import { purchaseRequisitionApi } from '@/mock'
import { purchaseRequisitions } from '@/mock/data'
import type { PurchaseRequisition, PurchaseRequisitionItem, PurchaseRequisitionStatus } from '@/types'

const router = useRouter()
const loading = ref(false)
const rows = ref<RowShape[]>([])
const selectedRows = ref<RowShape[]>([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const createdRange = ref<[string, string] | null>(null)
const activeStatus = ref<string>('all')

type RowShape =
  | {
      kind: 'header'
      rowKey: string
      bill: PurchaseRequisition
      billNo: string
      docStatus: PurchaseRequisitionStatus
      applyReason: string
      docOwner: string
      createdBy: string
      createdAt: string
      remark: string
    }
  | (PurchaseRequisitionItem & {
      kind: 'item'
      rowKey: string
      bill: PurchaseRequisition
      billNo: string
      docStatus: PurchaseRequisitionStatus
    })

const statusList: PurchaseRequisitionStatus[] = [
  '草稿',
  '待审批',
  '待采购',
  '采购中',
  '已完成',
  '已退回',
  '已作废',
]

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '草稿', value: '草稿' },
  { label: '待审批', value: '待审批' },
  { label: '待采购', value: '待采购' },
  { label: '采购中', value: '采购中' },
  { label: '已完成', value: '已完成' },
  { label: '已退回', value: '已退回' },
  { label: '已作废', value: '已作废' },
]

const query = reactive({
  keyword: '',
  searchContent: '',
  docOwner: '',
  buyer: '',
  category: '',
  brand: '',
})

const docOwnerOptions = computed(() =>
  Array.from(new Set(purchaseRequisitions.map((r) => r.docOwner))).filter(Boolean),
)
const buyerOptions = computed(() =>
  Array.from(new Set(purchaseRequisitions.flatMap((r) => [r.buyer, ...r.items.map((i) => i.buyer)]))).filter(Boolean),
)
const categoryOptions = computed(() =>
  Array.from(new Set(purchaseRequisitions.flatMap((r) => r.items.map((i) => i.category)))).filter(Boolean),
)
const brandOptions = computed(() =>
  Array.from(new Set(purchaseRequisitions.flatMap((r) => r.items.map((i) => i.brand)))).filter(Boolean),
)

const statusCounts = computed(() => {
  const counts: Record<string, number> = {}
  for (const s of statusList) {
    counts[s] = purchaseRequisitions.filter((r) => r.docStatus === s).length
  }
  return counts
})

function statusType(status: string) {
  switch (status) {
    case '草稿':
      return 'warning' as const
    case '待审批':
      return 'primary' as const
    case '待采购':
      return 'info' as const
    case '采购中':
      return 'primary' as const
    case '已完成':
      return 'success' as const
    case '已退回':
      return 'danger' as const
    case '已作废':
      return 'info' as const
    default:
      return 'info' as const
  }
}

function formatDate(iso: string) {
  if (!iso) return '—'
  return iso.slice(0, 16).replace('T', ' ')
}

function switchStatus(value: string) {
  activeStatus.value = value
  page.value = 1
  loadData()
}

function applyFilters(): PurchaseRequisition[] {
  let list = [...purchaseRequisitions]
  const kw = query.keyword.trim().toLowerCase()
  if (kw) list = list.filter((r) => r.billNo.toLowerCase().includes(kw))
  const sc = query.searchContent.trim().toLowerCase()
  if (sc) {
    list = list.filter((r) => {
      const inBill = r.applyReason.toLowerCase().includes(sc) || (r.remark ?? '').toLowerCase().includes(sc)
      const inItem = r.items.some(
        (i) =>
          i.sku.toLowerCase().includes(sc) ||
          i.skuName.toLowerCase().includes(sc) ||
          i.spu.toLowerCase().includes(sc) ||
          i.spuName.toLowerCase().includes(sc) ||
          i.materialCode.toLowerCase().includes(sc),
      )
      return inBill || inItem
    })
  }
  if (activeStatus.value !== 'all') {
    list = list.filter((r) => r.docStatus === activeStatus.value)
  }
  if (query.docOwner) list = list.filter((r) => r.docOwner === query.docOwner)
  if (query.buyer) {
    list = list.filter((r) => r.buyer === query.buyer || r.items.some((i) => i.buyer === query.buyer))
  }
  if (query.category) list = list.filter((r) => r.items.some((i) => i.category === query.category))
  if (query.brand) list = list.filter((r) => r.items.some((i) => i.brand === query.brand))
  if (createdRange.value) {
    const [from, to] = createdRange.value
    list = list.filter((r) => {
      const d = r.createdAt.slice(0, 10)
      return d >= from && d <= to
    })
  }
  return list
}

function flattenToRows(list: PurchaseRequisition[]): RowShape[] {
  const out: RowShape[] = []
  for (const bill of list) {
    out.push({
      kind: 'header',
      rowKey: `H-${bill.id}`,
      bill,
      billNo: bill.billNo,
      docStatus: bill.docStatus,
      applyReason: bill.applyReason,
      docOwner: bill.docOwner,
      createdBy: bill.createdBy,
      createdAt: bill.createdAt,
      remark: bill.remark ?? '',
    })
    bill.items.forEach((it, idx) => {
      out.push({
        ...it,
        kind: 'item',
        rowKey: `I-${bill.id}-${idx}`,
        bill,
        billNo: bill.billNo,
        docStatus: bill.docStatus,
      })
    })
  }
  return out
}

async function loadData() {
  loading.value = true
  try {
    const filtered = applyFilters()
    total.value = filtered.length
    const start = (page.value - 1) * pageSize
    const pageBills = filtered.slice(start, start + pageSize)
    rows.value = flattenToRows(pageBills)
    selectedRows.value = []
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  page.value = 1
  loadData()
}

function handleReset() {
  query.keyword = ''
  query.searchContent = ''
  query.docOwner = ''
  query.buyer = ''
  query.category = ''
  query.brand = ''
  createdRange.value = null
  activeStatus.value = 'all'
  page.value = 1
  loadData()
}

function rowClassName({ row }: { row: RowShape }) {
  return row.kind === 'header' ? 'requisition-header-row' : ''
}

/** 仅允许勾选单据头行（按单据粒度选择） */
function selectable(row: RowShape) {
  return row.kind === 'header'
}

/** 单据头所在单元格合并整行：单据号 + 状态 + 图片列以后所有商品列，均合并 */
function spanMethod({ row, columnIndex }: { row: RowShape; columnIndex: number }) {
  // 单据号（1）、状态（2）、图片（3）：保留单据头单格（不带合并）
  if (row.kind === 'header') {
    // 单据头行的"图片"列、SKU、SPU、物料编码、分类、品牌列，展示的是申请理由/单据负责人等元数据，
    // 这些列本身只在该行渲染，因此不需要横向合并
    return { rowspan: 1, colspan: 1 }
  }
  // 商品行：每个商品独立一行，不需要跨行合并
  return { rowspan: 1, colspan: 1 }
}

function openDetail(bill: PurchaseRequisition) {
  router.push(`/plan/purchase-requisition/${bill.id}`)
}

function goCreate() {
  router.push('/plan/purchase-requisition/new')
}

async function batchSubmit() {
  const bills = selectedRows.value.filter((r): r is Extract<RowShape, { kind: 'header' }> => r.kind === 'header').map((r) => r.bill)
  if (!bills.length) return
  const valid = bills.filter((r) => r.docStatus === '草稿' || r.docStatus === '已退回')
  if (!valid.length) {
    ElMessage.warning('请选择「草稿」或「已退回」状态的单据')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定提交选中的 ${valid.length} 张补货需求单？提交后将流转至「待审批」。`,
      '批量提交确认',
      { type: 'warning' },
    )
  } catch {
    return
  }
  for (const bill of valid) {
    await purchaseRequisitionApi.setDocStatus?.(bill.id, '待审批')
  }
  ElMessage.success(`已批量提交 ${valid.length} 张补货需求单`)
  loadData()
}

async function batchDelete() {
  const bills = selectedRows.value.filter((r): r is Extract<RowShape, { kind: 'header' }> => r.kind === 'header').map((r) => r.bill)
  if (!bills.length) return
  const valid = bills.filter((r) => r.docStatus === '草稿' || r.docStatus === '已作废' || r.docStatus === '已退回')
  if (!valid.length) {
    ElMessage.warning('仅「草稿」「已退回」「已作废」状态的单据支持删除')
    return
  }
  try {
    await ElMessageBox.confirm(
      `确定删除选中的 ${valid.length} 张补货需求单？删除后不可恢复。`,
      '批量删除确认',
      { type: 'warning', confirmButtonText: '确认删除', cancelButtonText: '取消' },
    )
  } catch {
    return
  }
  for (const bill of valid) {
    await purchaseRequisitionApi.remove(bill.id)
  }
  ElMessage.success(`已批量删除 ${valid.length} 张补货需求单`)
  loadData()
}

onMounted(loadData)
</script>

<style scoped>
.toolbar-icon-btn {
  @apply w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors;
}
.date-range-plain {
  border: none !important;
  box-shadow: none !important;
}
.date-range-plain :deep(.el-range-input) {
  background: transparent;
}
/* 单据头行加底色 */
:deep(.el-table .requisition-header-row td) {
  background-color: #f9fafb !important;
  font-weight: 500;
}
</style>