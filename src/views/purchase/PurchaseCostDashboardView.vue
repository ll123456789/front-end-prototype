<template>
  <div>
    <!-- 筛选栏 -->
    <div class="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <!-- 维度选择：SKU / SPU -->
        <div class="inline-flex border border-gray-200 rounded-md overflow-hidden text-xs">
          <button
            type="button"
            class="px-3 h-[30px] transition-colors"
            :class="query.dimension === 'sku' ? 'bg-blue-500 text-white font-medium' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="switchDimension('sku')"
          >
            SKU
          </button>
          <button
            type="button"
            class="px-3 h-[30px] border-l border-gray-200 transition-colors"
            :class="query.dimension === 'spu' ? 'bg-blue-500 text-white font-medium' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="switchDimension('spu')"
          >
            SPU
          </button>
        </div>

        <!-- 关键词搜索 -->
        <el-input
          v-model="query.keyword"
          :placeholder="query.dimension === 'spu' ? '搜索 SPU 编码 / 名称' : '搜索内容'"
          clearable
          class="!w-56"
          @keyup.enter="reload"
        >
          <template #prefix>
            <el-icon :size="14" class="text-gray-400"><Search /></el-icon>
          </template>
        </el-input>

        <!-- 接单时间（按月） -->
        <div class="flex items-center border border-[var(--el-border-color)] rounded-md overflow-hidden h-[32px]">
          <span class="px-3 text-xs text-gray-500 bg-gray-50 border-r border-[var(--el-border-color)] whitespace-nowrap leading-[30px]">
            接单时间
          </span>
          <el-select v-model="cyclePreset" class="cycle-plain !w-20" @change="onCyclePresetChange">
            <el-option label="按月" value="month" />
            <el-option label="按周" value="week" />
            <el-option label="按日" value="day" />
            <el-option label="按季" value="quarter" />
            <el-option label="按年" value="year" />
          </el-select>
          <el-date-picker
            v-model="dateRange"
            type="daterange"
            range-separator="→"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            class="!w-60 date-range-plain"
            @change="reload"
          />
        </div>

        <!-- 采购负责人 -->
        <el-select v-model="query.buyer" placeholder="采购负责人" clearable class="!w-36" @change="reload">
          <el-option label="全部" value="" />
          <el-option v-for="b in buyerOptions" :key="b" :label="b" :value="b" />
        </el-select>

        <!-- 分类 -->
        <el-select v-model="query.category" placeholder="分类" clearable class="!w-32" @change="reload">
          <el-option label="全部" value="" />
          <el-option v-for="c in categoryOptions" :key="c" :label="c" :value="c" />
        </el-select>

        <!-- 品牌 -->
        <el-select v-model="query.brand" placeholder="品牌" clearable class="!w-32" @change="reload">
          <el-option label="全部" value="" />
          <el-option v-for="b in brandOptions" :key="b" :label="b" :value="b" />
        </el-select>

        <el-button @click="handleReset">重置</el-button>

        <div class="ml-auto flex items-center gap-1">
          <el-tooltip content="刷新" placement="top">
            <button class="toolbar-icon-btn" @click="reload">
              <el-icon :size="15"><Refresh /></el-icon>
            </button>
          </el-tooltip>
        </div>
      </div>
    </div>

    <!-- 指标 / 周期 / 显示 切换 + 导出 -->
    <div class="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
      <div class="flex items-center gap-1.5 text-gray-500">
        <el-icon :size="13"><Star /></el-icon>
        <span>指标：</span>
        <el-radio-group v-model="query.metric" size="small" @change="reload">
          <el-radio-button label="unitCost">单个采购成本</el-radio-button>
          <el-radio-button label="qty">采购数量</el-radio-button>
          <el-radio-button label="avgPrice">采购均价</el-radio-button>
        </el-radio-group>
      </div>

      <div class="flex items-center gap-1.5 text-gray-500">
        <el-icon :size="13"><Calendar /></el-icon>
        <span>周期：</span>
        <el-radio-group v-model="query.cycle" size="small" @change="reload">
          <el-radio-button label="day">日</el-radio-button>
          <el-radio-button label="week">周</el-radio-button>
          <el-radio-button label="month">月</el-radio-button>
          <el-radio-button label="quarter">季度</el-radio-button>
          <el-radio-button label="year">年</el-radio-button>
        </el-radio-group>
      </div>

      <div class="flex items-center gap-1.5 text-gray-500">
        <el-icon :size="13"><Histogram /></el-icon>
        <span>显示：</span>
        <span class="text-gray-700">环比</span>
        <el-switch v-model="showChange" size="small" />
      </div>

      <div class="ml-auto">
        <el-button type="primary" :icon="Download" size="small" @click="onExport">导出报表</el-button>
      </div>
    </div>

    <!-- 提示语 -->
    <div class="flex items-start gap-1.5 mb-3 text-xs text-amber-600">
      <el-icon :size="13" class="mt-px shrink-0"><Warning /></el-icon>
      <span>采购成本按采购接单时间统计，默认显示含税单价</span>
    </div>

    <!-- 表格 -->
    <div class="bg-white rounded-lg border border-gray-200">
      <el-table
        :data="pagedRows"
        size="small"
        :header-cell-style="{ background: '#f9fafb', color: '#6b7280' }"
        :cell-style="{ paddingTop: '10px', paddingBottom: '10px' }"
        :show-overflow-tooltip="false"
      >
        <el-table-column label="图片" width="80" align="center">
          <template #default="{ row }">
            <div
              class="w-12 h-12 rounded-md flex items-center justify-center mx-auto"
              :style="placeholderStyle(row)"
            >
              <el-icon :size="22" class="text-white/80"><Picture /></el-icon>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="SKU" min-width="140">
          <template #default="{ row }">
            <div class="font-mono text-[12.5px] text-blue-600 cursor-pointer hover:underline">
              {{ row.code }}
            </div>
            <div class="text-[11px] text-gray-400 mt-0.5 line-clamp-1">{{ row.name }}</div>
          </template>
        </el-table-column>

        <el-table-column label="采购负责人" min-width="100">
          <template #default="{ row }">
            <span class="text-gray-700">{{ row.buyer }}</span>
          </template>
        </el-table-column>

        <el-table-column label="最新采购成本" min-width="260">
          <template #header>
            <div class="flex items-center gap-1 cursor-pointer select-none" @click="toggleCostSort">
              <span>最新采购成本</span>
              <el-icon :size="12" class="text-gray-400">
                <component :is="costSort === 'asc' ? 'ArrowUp' : costSort === 'desc' ? 'ArrowDown' : 'Sort'" />
              </el-icon>
            </div>
          </template>
          <template #default="{ row }">
            <div class="space-y-1.5">
              <div v-for="(s, idx) in row.latest" :key="idx" class="flex items-center gap-1.5 text-[12px]">
                <span class="inline-flex items-center px-1.5 py-px rounded bg-red-50 text-red-500 border border-red-100 text-[11px] leading-[16px] whitespace-nowrap">
                  {{ s.supplierName }}
                </span>
                <span class="font-mono font-semibold text-gray-900 w-14 text-right">¥{{ s.price.toFixed(2) }}</span>
                <span
                  v-if="showChange"
                  class="font-mono text-[11px] w-10 text-right inline-flex items-center justify-end gap-px"
                  :class="s.change >= 0 ? 'text-red-500' : 'text-emerald-500'"
                >
                  <el-icon :size="10"><component :is="s.change >= 0 ? 'CaretTop' : 'CaretBottom'" /></el-icon>
                  {{ Math.abs(s.change).toFixed(1) }}
                </span>
                <span class="text-gray-400 text-[11px] ml-auto">{{ s.orderDate }}</span>
              </div>
              <a class="text-[11px] text-blue-500 cursor-pointer hover:underline">查看完整价格历史 &gt;</a>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="趋势分析" min-width="180" align="center">
          <template #default="{ row }">
            <div class="flex items-center justify-center gap-2">
              <Sparkline
                :uid="row.id"
                :points="trendValues(row)"
                :width="160"
                :height="44"
              />
              <span class="op-btn" @click="onTrendDetail(row)">详情 &gt;</span>
            </div>
          </template>
        </el-table-column>

        <el-table-column label="成本明细" min-width="100" align="center">
          <template #default>
            <span class="op-btn">分批明细 &gt;</span>
          </template>
        </el-table-column>

        <el-table-column label="SKU 维度合计" min-width="110" align="right">
          <template #default>
            <span class="text-gray-400 text-[11px]">—</span>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="flex items-center justify-end px-4 py-3 border-t border-gray-100 text-xs text-gray-500 gap-3">
        <span>共 <span class="text-gray-900 font-semibold">{{ total }}</span> 条</span>
        <el-select v-model="pageSize" class="!w-24" size="small" @change="page = 1">
          <el-option label="20条/页" :value="20" />
          <el-option label="50条/页" :value="50" />
          <el-option label="100条/页" :value="100" />
        </el-select>
        <el-pagination
          :current-page="page"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next, jumper"
          background
          small
          @current-change="(p: number) => (page = p)"
        />
        <span class="ml-1">前往</span>
        <el-input v-model.number="jumpPage" class="!w-12" size="small" @keyup.enter="onJumpPage" />
        <span>页</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Calendar,
  CaretBottom,
  CaretTop,
  Download,
  Histogram,
  Picture,
  Refresh,
  Search,
  Star,
  Warning,
} from '@element-plus/icons-vue'
import Sparkline from '@/components/Sparkline.vue'
import { purchaseCostDashboardApi } from '@/mock'
import type {
  CostCycle,
  CostDimension,
  CostMetric,
  PurchaseCostDashboardRow,
  PurchaseCostTrendPoint,
} from '@/types'

const query = reactive<{
  dimension: CostDimension
  metric: CostMetric
  cycle: CostCycle
  keyword: string
  buyer: string
  category: string
  brand: string
}>({
  dimension: 'sku',
  metric: 'unitCost',
  cycle: 'month',
  keyword: '',
  buyer: '',
  category: '',
  brand: '',
})

const showChange = ref(true)
const dateRange = ref<[string, string] | null>(['2026-04-15', '2026-05-15'])
const cyclePreset = ref<CostCycle>('month')

const buyerOptions = purchaseCostDashboardApi.buyers()
const categoryOptions = purchaseCostDashboardApi.categories()
const brandOptions = purchaseCostDashboardApi.brands()

const allRows = ref<PurchaseCostDashboardRow[]>([])

function trendValues(row: PurchaseCostDashboardRow): number[] {
  return row.trend.map((p: PurchaseCostTrendPoint) => p.value)
}

function reload() {
  allRows.value = purchaseCostDashboardApi.list({
    dimension: query.dimension,
    metric: query.metric,
    cycle: query.cycle,
    keyword: query.keyword,
    buyer: query.buyer,
    category: query.category,
    brand: query.brand,
  })
  page.value = 1
}

const costSort = ref<'none' | 'asc' | 'desc'>('none')
function toggleCostSort() {
  costSort.value = costSort.value === 'asc' ? 'desc' : costSort.value === 'desc' ? 'none' : 'asc'
}

const sortedRows = computed(() => {
  if (costSort.value === 'none') return allRows.value
  const dir = costSort.value === 'asc' ? 1 : -1
  return [...allRows.value].sort((a, b) => {
    const aMin = Math.min(...a.latest.map((x) => x.price))
    const bMin = Math.min(...b.latest.map((x) => x.price))
    return (aMin - bMin) * dir
  })
})

const total = computed(() => sortedRows.value.length)
const page = ref(1)
const pageSize = ref(20)
const jumpPage = ref(1)
const pagedRows = computed(() => {
  const start = (page.value - 1) * pageSize.value
  return sortedRows.value.slice(start, start + pageSize.value)
})

function onJumpPage() {
  if (jumpPage.value < 1 || jumpPage.value > Math.ceil(total.value / pageSize.value)) {
    ElMessage.warning('页码超出范围')
    return
  }
  page.value = jumpPage.value
}

function switchDimension(d: CostDimension) {
  query.dimension = d
  reload()
}

function onCyclePresetChange(v: CostCycle) {
  query.cycle = v
  reload()
}

function handleReset() {
  query.keyword = ''
  query.buyer = ''
  query.category = ''
  query.brand = ''
  query.metric = 'unitCost'
  query.cycle = 'month'
  cyclePreset.value = 'month'
  costSort.value = 'none'
  reload()
}

function onExport() {
  ElMessage.success(`已提交导出任务：共 ${total.value} 条 (原型预留)`)
}

function onTrendDetail(row: PurchaseCostDashboardRow) {
  ElMessage.info(`查看 ${row.code} 的趋势详情（原型预留）`)
}

/** 根据 SKU/SPU code 生成稳定的占位色 */
function placeholderStyle(row: PurchaseCostDashboardRow) {
  let hash = 0
  for (let i = 0; i < row.colorKey.length; i += 1) {
    hash = row.colorKey.charCodeAt(i) + ((hash << 5) - hash)
  }
  const palette = [
    ['#93c5fd', '#3b82f6'],
    ['#fdba74', '#f97316'],
    ['#86efac', '#22c55e'],
    ['#f9a8d4', '#ec4899'],
    ['#c4b5fd', '#8b5cf6'],
    ['#5eead4', '#14b8a6'],
    ['#fde68a', '#f59e0b'],
    ['#fca5a5', '#ef4444'],
  ]
  const [from, to] = palette[Math.abs(hash) % palette.length]
  return {
    background: `linear-gradient(135deg, ${from}, ${to})`,
  }
}

watch(
  () => [query.dimension, query.metric, query.cycle],
  () => {
    cyclePreset.value = query.cycle
  },
)

reload()
</script>

<style scoped>
.toolbar-icon-btn {
  @apply w-8 h-8 flex items-center justify-center rounded-md border border-gray-200 bg-white text-gray-500 hover:text-gray-800 hover:bg-gray-50 transition-colors;
}
.cycle-plain {
  border: none !important;
  box-shadow: none !important;
}
.cycle-plain :deep(.el-select__wrapper) {
  box-shadow: none !important;
  background: transparent;
  min-height: 30px;
}
.date-range-plain {
  border: none !important;
  box-shadow: none !important;
}
.date-range-plain :deep(.el-range-input) {
  background: transparent;
}
:deep(.el-radio-button__inner) {
  padding: 5px 10px;
  font-size: 12px;
}
:deep(.el-table .el-table__cell) {
  vertical-align: top;
}
:deep(.el-table th.el-table__cell .cell) {
  font-weight: 500;
}
</style>
