<template>
  <div v-if="loading" class="bg-white rounded-lg border border-gray-200 p-16" v-loading="loading" />
  <template v-else-if="row && module">
    <!-- 标题 + 操作 -->
    <div class="flex items-center justify-between mb-4">
      <h1 class="text-lg font-semibold text-gray-900">{{ row[module.nameField] }}</h1>
      <div v-if="!module.hideEdit || !module.hideDelete" class="flex items-center gap-2">
        <el-button v-if="!module.hideDelete" @click="deleteVisible = true">删除</el-button>
        <el-button v-if="!module.hideEdit" type="primary" @click="openEdit">编辑</el-button>
      </div>
    </div>

    <!-- 分组卡片 -->
    <div class="bg-white rounded-lg border border-gray-200 p-5 space-y-5">
      <div v-for="group in module.groups" :key="group.title">
        <h4 class="detail-section-title">{{ group.title }}</h4>
        <div class="grid grid-cols-3 gap-x-6 gap-y-4">
          <div v-for="item in group.items" :key="item.prop" :class="{ 'col-span-3': item.full }">
            <div class="text-xs text-gray-400 mb-0.5">{{ item.label }}</div>
            <StatusBadge v-if="item.format === 'status'" :status="row[item.prop]" />
            <div
              v-else-if="item.format === 'image'"
              class="w-20 h-20 rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden"
            >
              <img v-if="row[item.prop]" :src="row[item.prop]" class="w-full h-full object-cover" />
              <el-icon v-else :size="22"><Picture /></el-icon>
            </div>
            <div v-else-if="item.big" class="text-xl font-semibold text-gray-900">
              {{ displayValue(item) }}
            </div>
            <div v-else class="text-sm text-gray-700">
              {{ displayValue(item) }}
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 删除确认 -->
    <ConfirmDialog
      v-model="deleteVisible"
      title="删除确认"
      danger
      confirm-text="确认删除"
      :message="`确定删除${module.entityLabel}「${row[module.nameField]}」吗？删除后数据不可恢复，请谨慎操作。`"
      :submitting="deleting"
      @confirm="handleDelete"
    />
  </template>
  <el-empty v-else :description="`${module?.entityLabel ?? '数据'}不存在或已被删除`" />
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Picture } from '@element-plus/icons-vue'
import StatusBadge from '@/components/StatusBadge.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import { detailRegistry } from '@/modules/detailRegistry'
import type { DetailItem } from '@/components/crud/types'
import { applyFormat } from '@/utils/format'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()

const module = computed(() => detailRegistry[route.params.module as string])
const row = ref<Record<string, any> | null>(null)
const loading = ref(true)
const deleteVisible = ref(false)
const deleting = ref(false)

onMounted(async () => {
  if (module.value) {
    const found = await module.value.api.getById(Number(route.params.id))
    row.value = found ?? null
    if (found) {
      setTabTitle(route.path, `${module.value.entityLabel}详情 - ${found[module.value.nameField]}`)
    }
  }
  loading.value = false
})

function openEdit() {
  // 跳回列表页并携带编辑参数，由列表页打开编辑弹窗
  router.push({ path: listPathOf(route.params.module as string), query: { edit: String(row.value?.id) } })
}

async function handleDelete() {
  if (!row.value || !module.value) return
  deleting.value = true
  try {
    await module.value.api.remove(row.value.id)
    ElMessage.success('删除成功')
    deleteVisible.value = false
    closeSelf()
  } finally {
    deleting.value = false
  }
}

function closeSelf() {
  const next = removeTab(route.path)
  router.push(next ?? listPathOf(route.params.module as string))
}

/** 详情值展示：支持组合字段（长×宽×高）与单位后缀 */
function displayValue(item: DetailItem): string {
  const record = row.value ?? {}
  if (item.joinProps?.length) {
    const parts = item.joinProps.map((p) => record[p]).filter((v) => v !== undefined && v !== null && v !== '' && v !== 0)
    if (!parts.length) return '-'
    return parts.join(item.joinSeparator ?? ' × ') + (item.suffix ? ` ${item.suffix}` : '')
  }
  const base = applyFormat(item.format, record[item.prop])
  if (base === '-') return base
  const unit = item.unitProp ? record[item.unitProp] : item.suffix
  return unit ? `${base} ${unit}` : base
}

/** 模块对应的列表页路径 */
function listPathOf(moduleKey: string): string {
  const map: Record<string, string> = {
    product: '/product/list',
    spu: '/product/spu',
    brand: '/product/brand',
    attribute: '/product/attribute',
    category: '/product/category',
    goods: '/sales/goods',
    warehouse: '/inventory/warehouse',
    logistics: '/logistics/provider',
    'logistics-channel': '/logistics/channel',
    'logistics-plan': '/logistics/plan',
    company: '/finance/company',
    'bank-account': '/finance/bank',
    'bank-flow': '/finance/bank-flow',
    'exchange-rate': '/finance/exchange-rate',
    supplier: '/purchase/supplier',
    user: '/system/user',
    department: '/system/department',
    dataPermission: '/system/data-permission',
    shop: '/system/shop',
  }
  return map[moduleKey] ?? '/dashboard'
}
</script>

<style scoped>
.detail-section-title {
  @apply text-sm font-semibold text-gray-800 mb-3 pl-2 border-l-[3px] border-blue-600 leading-none py-0.5;
}
</style>
