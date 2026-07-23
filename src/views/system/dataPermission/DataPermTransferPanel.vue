<template>
  <div class="data-perm-transfer flex gap-2 items-stretch">
    <!-- 左侧：待选 -->
    <div class="flex-1 min-w-0 border border-gray-200 rounded-lg flex flex-col">
      <div class="px-3 py-2 text-xs text-gray-500 border-b border-gray-100 bg-gray-50">
        请选择你要添加的{{ entityLabel }}
      </div>
      <div class="p-2 flex flex-wrap gap-2 border-b border-gray-100">
        <el-input
          v-model="leftKeyword"
          :placeholder="searchPlaceholder"
          clearable
          size="small"
          style="width: 140px"
          @keyup.enter="loadLeft(1)"
        />
        <template v-if="tabKey === 'shop'">
          <el-select v-model="leftPlatform" placeholder="平台" clearable size="small" style="width: 110px" @change="loadLeft(1)">
            <el-option v-for="p in shopOptions.platforms" :key="p" :label="p" :value="p" />
          </el-select>
          <el-select v-model="leftCountry" placeholder="国家" clearable size="small" style="width: 90px" @change="loadLeft(1)">
            <el-option v-for="c in shopOptions.countries" :key="c" :label="c" :value="c" />
          </el-select>
        </template>
      </div>
      <el-table
        v-loading="leftLoading"
        :data="leftList"
        size="small"
        max-height="280"
        row-key="id"
        @selection-change="onLeftSelect"
      >
        <el-table-column type="selection" width="36" align="center" />
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :min-width="col.minWidth"
          show-overflow-tooltip
        />
      </el-table>
      <div class="flex justify-end p-2 border-t border-gray-100">
        <el-pagination
          v-model:current-page="leftPage"
          :page-size="pageSize"
          :total="leftTotal"
          layout="prev, pager, next"
          small
          background
          @current-change="loadLeft"
        />
      </div>
    </div>

    <!-- 中间按钮 -->
    <div class="flex flex-col justify-center gap-2 shrink-0">
      <el-button :icon="ArrowRight" circle size="small" :disabled="!leftSelected.length" @click="moveRight" />
      <el-button :icon="ArrowLeft" circle size="small" :disabled="!rightSelected.length" @click="moveLeft" />
    </div>

    <!-- 右侧：已选 -->
    <div class="flex-1 min-w-0 border border-gray-200 rounded-lg flex flex-col">
      <div class="px-3 py-2 text-xs text-gray-500 border-b border-gray-100 bg-gray-50">
        已选（{{ selectedIds.length }}）
      </div>
      <div class="p-2 border-b border-gray-100">
        <el-input
          v-model="rightKeyword"
          :placeholder="searchPlaceholder"
          clearable
          size="small"
          style="width: 160px"
          @keyup.enter="loadRight(1)"
        />
      </div>
      <el-table
        v-loading="rightLoading"
        :data="rightList"
        size="small"
        max-height="280"
        row-key="id"
        @selection-change="onRightSelect"
      >
        <el-table-column type="selection" width="36" align="center" />
        <el-table-column
          v-for="col in columns"
          :key="col.prop"
          :prop="col.prop"
          :label="col.label"
          :min-width="col.minWidth"
          show-overflow-tooltip
        />
      </el-table>
      <div class="flex justify-end p-2 border-t border-gray-100">
        <el-pagination
          v-model:current-page="rightPage"
          :page-size="pageSize"
          :total="rightTotal"
          layout="prev, pager, next"
          small
          background
          @current-change="loadRight"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref, watch } from 'vue'
import { ArrowLeft, ArrowRight } from '@element-plus/icons-vue'
import { dataPermOrgApi, type DataPermTabKey, type TransferItem } from '@/mock/dataPermOrgApi'
import type { TransferColumn } from './columnDefs'
import { TRANSFER_SEARCH_PLACEHOLDER } from './columnDefs'

const props = defineProps<{
  tabKey: DataPermTabKey
  columns: TransferColumn[]
  selectedIds: number[]
  entityLabel: string
}>()

const emit = defineEmits<{
  (e: 'update:selectedIds', ids: number[]): void
}>()

const pageSize = 20
const leftLoading = ref(false)
const rightLoading = ref(false)
const leftList = ref<TransferItem[]>([])
const rightList = ref<TransferItem[]>([])
const leftSelected = ref<TransferItem[]>([])
const rightSelected = ref<TransferItem[]>([])
const leftKeyword = ref('')
const rightKeyword = ref('')
const leftPlatform = ref('')
const leftCountry = ref('')
const leftPage = ref(1)
const rightPage = ref(1)
const leftTotal = ref(0)
const rightTotal = ref(0)

const shopOptions = ref({ platforms: [] as string[], countries: [] as string[] })
const searchPlaceholder = TRANSFER_SEARCH_PLACEHOLDER[props.tabKey]

watch(
  () => props.selectedIds,
  () => {
    loadLeft(leftPage.value)
    loadRight(rightPage.value)
  },
  { deep: true },
)

watch(
  () => props.tabKey,
  () => {
    leftPage.value = 1
    rightPage.value = 1
    loadLeft(1)
    loadRight(1)
  },
)

async function loadLeft(p = leftPage.value) {
  leftPage.value = p
  leftLoading.value = true
  try {
    const res = await dataPermOrgApi.listAvailable(props.tabKey, {
      page: leftPage.value,
      pageSize,
      keyword: leftKeyword.value,
      excludeIds: props.selectedIds,
      platform: leftPlatform.value || undefined,
      country: leftCountry.value || undefined,
    })
    leftList.value = res.list
    leftTotal.value = res.total
    leftSelected.value = []
  } finally {
    leftLoading.value = false
  }
}

async function loadRight(p = rightPage.value) {
  rightPage.value = p
  rightLoading.value = true
  try {
    const res = await dataPermOrgApi.listSelected(props.tabKey, props.selectedIds, {
      page: rightPage.value,
      pageSize,
      keyword: rightKeyword.value,
    })
    rightList.value = res.list
    rightTotal.value = res.total
    rightSelected.value = []
  } finally {
    rightLoading.value = false
  }
}

function onLeftSelect(rows: TransferItem[]) {
  leftSelected.value = rows
}

function onRightSelect(rows: TransferItem[]) {
  rightSelected.value = rows
}

function moveRight() {
  const ids = new Set(props.selectedIds)
  leftSelected.value.forEach((i) => ids.add(i.id))
  emit('update:selectedIds', [...ids])
}

function moveLeft() {
  const removeIds = new Set(rightSelected.value.map((i) => i.id))
  emit(
    'update:selectedIds',
    props.selectedIds.filter((id) => !removeIds.has(id)),
  )
}

onMounted(async () => {
  if (props.tabKey === 'shop') {
    shopOptions.value = await dataPermOrgApi.getShopFilterOptions()
  }
  loadLeft(1)
  loadRight(1)
})
</script>
