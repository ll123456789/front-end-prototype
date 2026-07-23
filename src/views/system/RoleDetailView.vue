<template>
  <div class="max-w-3xl">
    <div v-if="loading" class="bg-white rounded-lg border border-gray-200 p-10" v-loading="loading" />
    <template v-else-if="role">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-lg font-semibold text-gray-900">{{ role.name }}</h1>
        <el-button @click="closePage">关闭页面</el-button>
      </div>

      <div class="bg-white rounded-lg border border-gray-200 p-5 mb-4">
        <h4 class="form-group-title">基本信息</h4>
        <div class="grid grid-cols-2 gap-x-6 gap-y-4">
          <div>
            <div class="text-xs text-gray-400 mb-0.5">角色名称</div>
            <div class="text-sm text-gray-800 font-medium">{{ role.name }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">使用状态</div>
            <StatusBadge :status="role.status" />
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">创建时间</div>
            <div class="text-sm text-gray-800">{{ formatDateTime(role.createdAt) }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">最近更新时间</div>
            <div class="text-sm text-gray-800">{{ formatDateTime(role.updatedAt) }}</div>
          </div>
          <div>
            <div class="text-xs text-gray-400 mb-0.5">更新人</div>
            <div class="text-sm text-gray-800">{{ role.updatedBy || '-' }}</div>
          </div>
        </div>
      </div>

      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <h4 class="form-group-title">描述</h4>
        <p class="text-sm text-gray-700 leading-relaxed">{{ role.description || '暂无说明' }}</p>
      </div>
    </template>
    <el-empty v-else description="角色不存在或已被删除" />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import StatusBadge from '@/components/StatusBadge.vue'
import { roleApi } from '@/mock'
import type { Role } from '@/types'
import { formatDateTime } from '@/utils/format'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()
const role = ref<Role | null>(null)
const loading = ref(true)

onMounted(async () => {
  const found = await roleApi.getById(Number(route.params.id))
  role.value = (found as Role) ?? null
  if (found) setTabTitle(route.path, `角色详情 - ${found.name}`)
  loading.value = false
})

function closePage() {
  const next = removeTab(route.path)
  router.push(next ?? '/system/role')
}
</script>
