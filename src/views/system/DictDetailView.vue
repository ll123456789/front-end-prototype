<template>
  <div class="max-w-3xl">
    <div v-if="loading" class="bg-white rounded-lg border border-gray-200 p-10" v-loading="loading" />
    <template v-else-if="item">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-semibold text-gray-900">{{ item.dictName }} / {{ item.itemName }}</h1>
        <el-button @click="closePage">关闭页面</el-button>
      </div>

      <!-- 字典分组卡片 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5 mb-4">
        <h4 class="form-group-title">字典分组</h4>
        <div class="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <div class="text-xs text-gray-400 mb-0.5">字典编码</div>
            <div class="text-sm text-gray-800 font-mono">{{ item.dictCode }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">字典名称</div>
            <div class="text-sm text-gray-800 font-medium">{{ item.dictName }}</div>
          </div>
        </div>
      </div>

      <!-- 当前字典项卡片 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5 mb-4">
        <h4 class="form-group-title">字典项明细</h4>
        <div class="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <div class="text-xs text-gray-400 mb-0.5">字典项编码</div>
            <div class="text-sm text-gray-800 font-mono">{{ item.itemCode }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">字典项名称</div>
            <div class="text-sm text-gray-800 font-medium">{{ item.itemName }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">排序</div>
            <div class="text-sm text-gray-800">{{ item.sort }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">使用状态</div>
            <StatusBadge :status="item.status" />
          </div>
          <div class="col-span-2">
            <div class="text-xs text-gray-400 mb-0.5">备注</div>
            <div class="text-sm text-gray-700">{{ item.remark || '-' }}</div>
          </div>
        </div>
      </div>

      <!-- 同组其他字典项 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <h4 class="form-group-title">同组字典项（{{ siblings.length }}）</h4>
        <div class="divide-y divide-gray-50">
          <div
            v-for="s in siblings"
            :key="s.id"
            class="py-2.5 flex items-center justify-between"
          >
            <div class="flex items-center gap-3">
              <span class="text-xs font-mono text-gray-400 w-24">{{ s.itemCode }}</span>
              <span class="text-sm text-gray-800">{{ s.itemName }}</span>
              <span v-if="s.id === item.id" class="text-xs text-blue-600">当前</span>
            </div>
            <StatusBadge :status="s.status" />
          </div>
        </div>
      </div>
    </template>
    <el-empty v-else description="字典项不存在或已被删除" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { dictApi } from '@/mock'
import type { DictItem } from '@/types'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()
const item = ref<DictItem | null>(null)
const loading = ref(true)

const siblings = computed(() =>
  item.value ? (dictApi.raw() as DictItem[]).filter((d) => d.dictCode === item.value!.dictCode) : [],
)

onMounted(async () => {
  const found = await dictApi.getById(Number(route.params.id))
  item.value = (found as DictItem) ?? null
  if (found) setTabTitle(route.path, `字典详情 - ${found.itemName}`)
  loading.value = false
})

function closePage() {
  const next = removeTab(route.path)
  router.push(next ?? '/system/dict')
}
</script>
