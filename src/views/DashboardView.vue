<template>
  <div>
    <!-- 看板快捷入口 -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
      <div
        v-for="entry in entries"
        :key="entry.path"
        class="bg-white rounded-lg border border-gray-200 p-4 flex items-center gap-3 cursor-pointer hover:border-blue-300 hover:shadow-sm transition-all"
        @click="goTo(entry.path)"
      >
        <div
          class="w-10 h-10 rounded-md flex items-center justify-center shrink-0"
          :style="{ background: entry.bg }"
        >
          <el-icon :size="20" color="#fff"><component :is="entry.icon" /></el-icon>
        </div>
        <div class="min-w-0 flex-1">
          <div class="text-sm font-semibold text-gray-800">{{ entry.title }}</div>
          <div class="text-xs text-gray-400 mt-0.5 truncate">{{ entry.desc }}</div>
        </div>
        <el-icon :size="14" class="text-gray-300"><ArrowRight /></el-icon>
      </div>
    </div>

    <!-- 指标卡片 -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
      <div
        v-for="card in statCards"
        :key="card.label"
        class="bg-white rounded-lg border border-gray-200 p-4"
      >
        <div class="flex items-center justify-between">
          <span class="text-xs text-gray-500">{{ card.label }}</span>
          <el-icon :size="16" class="text-gray-300"><component :is="card.icon" /></el-icon>
        </div>
        <div class="text-2xl font-semibold text-gray-900 mt-2">{{ card.value }}</div>
        <div class="text-xs text-gray-400 mt-1">{{ card.sub }}</div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <!-- 平台店铺分布 -->
      <div class="bg-white rounded-lg border border-gray-200 p-4 lg:col-span-1">
        <h3 class="text-sm font-semibold text-gray-800 mb-4">店铺区域分布</h3>
        <div class="space-y-3">
          <div v-for="p in regionStats" :key="p.name">
            <div class="flex justify-between text-xs mb-1">
              <span class="text-gray-600">{{ p.name }}</span>
              <span class="text-gray-400">{{ p.count }} 家</span>
            </div>
            <div class="h-1.5 bg-gray-100 rounded-full overflow-hidden">
              <div class="h-full bg-blue-500 rounded-full" :style="{ width: p.percent + '%' }" />
            </div>
          </div>
        </div>
      </div>

      <!-- 店铺健康 -->
      <div class="bg-white rounded-lg border border-gray-200 p-4 lg:col-span-1">
        <h3 class="text-sm font-semibold text-gray-800 mb-4">店铺健康评级</h3>
        <div class="space-y-3">
          <div
            v-for="g in healthStats"
            :key="g.rating"
            class="flex items-center justify-between py-2 px-3 bg-gray-50/60 rounded-md"
          >
            <div class="flex items-center gap-2">
              <span
                class="px-1.5 py-0.5 rounded text-xs font-semibold"
                :class="g.class"
              >
                {{ g.rating }}
              </span>
              <span class="text-sm text-gray-600">{{ g.label }}</span>
            </div>
            <span class="text-sm font-medium text-gray-900">{{ g.count }} 家</span>
          </div>
        </div>
      </div>

      <!-- 最近新增 SKU -->
      <div class="bg-white rounded-lg border border-gray-200 p-4 lg:col-span-1">
        <h3 class="text-sm font-semibold text-gray-800 mb-3">最近新增 SKU</h3>
        <div class="divide-y divide-gray-50">
          <div v-for="p in recentProducts" :key="p.id" class="py-2.5 flex items-center justify-between">
            <div class="min-w-0">
              <div class="text-sm text-gray-800 truncate">{{ p.nameCn }}</div>
              <div class="text-xs text-gray-400 mt-0.5">{{ p.sku }} · {{ p.category }}</div>
            </div>
            <span class="text-xs text-gray-500 shrink-0 ml-3">{{ p.brand }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ArrowRight,
  Box,
  DataAnalysis,
  Goods,
  OfficeBuilding,
  Shop,
  User,
  Van,
} from '@element-plus/icons-vue'
import {
  brands,
  logisticsList,
  companies,
  products,
  shops,
  spus,
  suppliers,
  users,
  warehouses,
} from '@/mock/data'
import { purchaseCostDashboardApi } from '@/mock'

const router = useRouter()

function goTo(path: string) {
  router.push(path)
}

const entries = [
  {
    title: '采购成本看板',
    desc: '按 SKU / SPU 维度看最新成本与趋势',
    path: '/purchase/cost-dashboard',
    icon: DataAnalysis,
    bg: 'linear-gradient(135deg, #3b82f6, #1d4ed8)',
  },
]

const statCards = [
  { label: 'SKU 总数', value: products.length.toLocaleString(), sub: `启用 ${products.filter((p) => p.status === 'enabled').length} 个`, icon: Goods },
  { label: 'SPU 总数', value: spus.length.toLocaleString(), sub: `覆盖 ${new Set(spus.map((s) => s.category)).size} 个分类`, icon: Goods },
  { label: '在营店铺', value: shops.filter((s) => s.status === 'enabled').length.toLocaleString(), sub: `运营中 ${shops.filter((s) => s.shopStatus === '运营中').length} 家`, icon: Shop },
  { label: '合作供应商', value: suppliers.filter((s) => s.cooperation === '合作中').length.toLocaleString(), sub: `共 ${suppliers.length} 家档案`, icon: OfficeBuilding },
  { label: '系统用户', value: users.filter((u) => u.status === 'enabled').length.toLocaleString(), sub: `共 ${users.length} 个账号`, icon: User },
  { label: '仓库网点', value: warehouses.length.toLocaleString(), sub: `启用 ${warehouses.filter((w) => w.status === 'enabled').length} 个`, icon: Box },
  { label: '物流商', value: logisticsList.length.toLocaleString(), sub: `正常合作 ${logisticsList.filter((l) => l.cooperation === '正常合作').length} 家`, icon: Van },
  { label: '公司主体', value: companies.length.toLocaleString(), sub: `品牌 ${brands.length} 个`, icon: OfficeBuilding },
]

const regionStats = computed(() => {
  const counter = new Map<string, number>()
  shops.forEach((s) => counter.set(s.region, (counter.get(s.region) ?? 0) + 1))
  const max = Math.max(...counter.values())
  return [...counter.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, count, percent: Math.round((count / max) * 100) }))
})

const healthStats = computed(() => {
  const count = (r: string) => shops.filter((s) => s.healthRating === r).length
  return [
    { rating: 'GREAT', label: '健康优秀', count: count('GREAT'), class: 'bg-emerald-100 text-emerald-700' },
    { rating: 'GOOD', label: '健康良好', count: count('GOOD'), class: 'bg-blue-100 text-blue-700' },
    { rating: 'FAIR', label: '需要关注', count: count('FAIR'), class: 'bg-amber-100 text-amber-700' },
  ]
})

const recentProducts = computed(() => products.slice(0, 6))
</script>
