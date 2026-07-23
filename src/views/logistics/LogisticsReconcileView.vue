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
          placeholder="请输入 (模糊)"
          clearable
          class="!w-64 keyword-input"
          @keyup.enter="handleSearch"
        >
          <template #prepend>对账单号</template>
        </el-input>
        <el-select v-model="query.purchaseEntity" placeholder="采购主体" clearable class="!w-44">
          <el-option label="全部" value="all" />
          <el-option v-for="opt in entityOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-select v-model="query.logisticsProvider" placeholder="物流商名称" clearable filterable class="!w-48">
          <el-option label="全部" value="all" />
          <el-option v-for="opt in providerOptions" :key="opt" :label="opt" :value="opt" />
        </el-select>
        <el-select v-model="query.docStatusFilter" placeholder="单据状态" clearable class="!w-36">
          <el-option label="全部" value="all" />
          <el-option v-for="s in statusList" :key="s" :label="s" :value="s" />
        </el-select>
        <div class="flex items-center border border-[var(--el-border-color)] rounded-md overflow-hidden">
          <span class="px-3 text-sm text-gray-500 bg-gray-50 border-r border-[var(--el-border-color)] whitespace-nowrap leading-[30px]">
            对账周期
          </span>
          <el-date-picker
            v-model="periodRange"
            type="monthrange"
            range-separator="→"
            start-placeholder="开始年月"
            end-placeholder="结束年月"
            value-format="YYYY-MM"
            class="!w-56 date-range-plain"
          />
        </div>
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
      <el-button type="primary" :disabled="!selectedRows.length" @click="batchAction('对账')">
        批量对账
      </el-button>
      <el-button type="primary" :disabled="!selectedRows.length" @click="batchAction('核销')">
        批量核销
      </el-button>
      <span v-if="selectedRows.length" class="text-sm text-gray-400">
        已选 <span class="text-gray-700 font-medium">{{ selectedRows.length }}</span> 条
      </span>
    </div>

    <!-- 表格 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        v-loading="loading"
        :data="rows"
        size="small"
        row-key="id"
        :header-cell-style="{ background: '#f9fafb' }"
        show-summary
        :summary-method="summaryMethod"
        @selection-change="selectedRows = $event"
      >
        <el-table-column type="selection" width="44" align="center" />
        <el-table-column label="序号" width="60" align="center">
          <template #default="{ $index }">{{ (page - 1) * pageSize + $index + 1 }}</template>
        </el-table-column>
        <el-table-column prop="billNo" label="对账单号" width="150">
          <template #default="{ row }">
            <span class="text-blue-600 cursor-pointer hover:underline" @click="openDetail(row)">
              {{ row.billNo }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="period" label="对账周期" width="100" />
        <el-table-column prop="docStatus" label="单据状态" width="120">
          <template #default="{ row }">
            <StatusBadge :type="statusType(row.docStatus)" :label="row.docStatus" />
          </template>
        </el-table-column>
        <el-table-column prop="purchaseEntity" label="采购主体" min-width="140" show-overflow-tooltip />
        <el-table-column prop="customsEntity" label="报关主体" width="120" show-overflow-tooltip />
        <el-table-column prop="logisticsProvider" label="物流商名称" min-width="140" show-overflow-tooltip />
        <el-table-column prop="settlement" label="结算方式/周期" width="120" />
        <el-table-column prop="freight" label="运费" width="110" align="right">
          <template #default="{ row }">{{ formatMoney(row.freight) }}</template>
        </el-table-column>
        <el-table-column prop="tax" label="税费" width="110" align="right">
          <template #default="{ row }">{{ formatMoney(row.tax) }}</template>
        </el-table-column>
        <el-table-column prop="customsFee" label="报关费" width="110" align="right">
          <template #default="{ row }">{{ formatMoney(row.customsFee) }}</template>
        </el-table-column>
        <el-table-column prop="surcharge" label="附加费合计" width="120" align="right">
          <template #default="{ row }">{{ formatMoney(row.surcharge) }}</template>
        </el-table-column>
        <el-table-column prop="discount" label="折扣" width="100" align="right">
          <template #default="{ row }">{{ formatMoney(row.discount) }}</template>
        </el-table-column>
        <el-table-column prop="totalAmount" label="总费用" width="120" align="right">
          <template #default="{ row }">{{ formatMoney(row.totalAmount) }}</template>
        </el-table-column>
        <el-table-column prop="invoiceNo" label="发票号码" width="130">
          <template #default="{ row }">{{ row.invoiceNo || '—' }}</template>
        </el-table-column>
        <el-table-column prop="remark" label="单据备注" min-width="120" show-overflow-tooltip />
        <el-table-column label="操作" width="120" fixed="right">
          <template #default="{ row }">
            <span
              v-if="row.docStatus !== '已完成'"
              class="op-btn"
              @click="openDetail(row, 'edit')"
            >
              编辑
            </span>
            <span class="op-btn" @click="openDetail(row)">详情</span>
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
import { Download, Refresh } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import StatusBadge from '@/components/StatusBadge.vue'
import { logisticsReconcileApi } from '@/mock'
import { companies, logisticsReconciles } from '@/mock/data'
import type { LogisticsReconcile, LogisticsReconcileStatus } from '@/types'

const router = useRouter()
const loading = ref(false)
const rows = ref<LogisticsReconcile[]>([])
const selectedRows = ref<LogisticsReconcile[]>([])
const page = ref(1)
const pageSize = 10
const total = ref(0)
const periodRange = ref<[string, string] | null>(null)
const activeStatus = ref<string>('all')

const statusList: LogisticsReconcileStatus[] = ['待对账', '待上传发票', '待财务复核', '已完成']

const statusTabs = [
  { label: '全部', value: 'all' },
  { label: '待对账', value: '待对账' },
  { label: '待上传发票', value: '待上传发票' },
  { label: '待财务复核', value: '待财务复核' },
  { label: '已完成', value: '已完成' },
]

const query = reactive({
  keyword: '',
  purchaseEntity: '',
  logisticsProvider: '',
  docStatusFilter: '',
})

const entityOptions = computed(() => [...new Set(companies.slice(0, 6).map((c) => c.fullName))])
const providerOptions = computed(() => [...new Set(logisticsReconciles.map((r) => r.logisticsProvider))])

const statusCounts = computed(() => {
  const all = logisticsReconcileApi.raw() as LogisticsReconcile[]
  const counts: Record<string, number> = {}
  for (const s of statusList) {
    counts[s] = all.filter((r) => r.docStatus === s).length
  }
  return counts
})

function statusType(status: string) {
  switch (status) {
    case '待对账':
      return 'danger' as const
    case '待上传发票':
      return 'primary' as const
    case '待财务复核':
      return 'warning' as const
    case '已完成':
      return 'success' as const
    default:
      return 'info' as const
  }
}

function formatMoney(value: number) {
  return `¥ ${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

const amountFields = ['freight', 'tax', 'customsFee', 'surcharge', 'discount', 'totalAmount'] as const

function summaryMethod(param: { columns: any[]; data: LogisticsReconcile[] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 1) return '合计'
    if (amountFields.includes(col.property)) {
      return formatMoney(data.reduce((s, r) => s + (r[col.property as keyof LogisticsReconcile] as number), 0))
    }
    return ''
  })
}

function switchStatus(value: string) {
  activeStatus.value = value
  page.value = 1
  loadData()
}

async function loadData() {
  loading.value = true
  try {
    let list = [...(logisticsReconcileApi.raw() as LogisticsReconcile[])]
    const kw = query.keyword.trim().toLowerCase()
    if (kw) list = list.filter((r) => r.billNo.toLowerCase().includes(kw))
    if (query.purchaseEntity && query.purchaseEntity !== 'all') {
      list = list.filter((r) => r.purchaseEntity === query.purchaseEntity)
    }
    if (query.logisticsProvider && query.logisticsProvider !== 'all') {
      list = list.filter((r) => r.logisticsProvider === query.logisticsProvider)
    }
    const statusFilter =
      activeStatus.value !== 'all'
        ? activeStatus.value
        : query.docStatusFilter && query.docStatusFilter !== 'all'
          ? query.docStatusFilter
          : ''
    if (statusFilter) list = list.filter((r) => r.docStatus === statusFilter)
    if (periodRange.value) {
      const [from, to] = periodRange.value
      list = list.filter((r) => r.period >= from && r.period <= to)
    }
    total.value = list.length
    const start = (page.value - 1) * pageSize
    rows.value = list.slice(start, start + pageSize)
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
  query.purchaseEntity = ''
  query.logisticsProvider = ''
  query.docStatusFilter = ''
  periodRange.value = null
  activeStatus.value = 'all'
  page.value = 1
  loadData()
}

function openDetail(row: LogisticsReconcile, mode: 'view' | 'edit' = 'view') {
  router.push({
    path: `/logistics/reconcile/${row.id}`,
    query: mode === 'edit' ? { mode: 'edit' } : undefined,
  })
}

async function batchAction(kind: '对账' | '核销') {
  if (!selectedRows.value.length) return
  const targetStatus = kind === '对账' ? '待上传发票' : '已完成'
  const expectStatus = kind === '对账' ? '待对账' : '待财务复核'
  const valid = selectedRows.value.filter((r) => r.docStatus === expectStatus)
  if (!valid.length) {
    ElMessage.warning(`请选择状态为「${expectStatus}」的单据`)
    return
  }
  for (const row of valid) {
    await logisticsReconcileApi.setDocStatus?.(row.id, targetStatus)
  }
  ElMessage.success(`已批量${kind} ${valid.length} 条`)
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
</style>
