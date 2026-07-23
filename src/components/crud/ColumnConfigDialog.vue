<template>
  <el-dialog
    :model-value="modelValue"
    title="列配置"
    width="680"
    :close-on-click-modal="false"
    @update:model-value="$emit('update:modelValue', $event)"
    @open="init"
  >
    <div class="flex border border-gray-200 rounded-lg overflow-hidden" style="height: 400px">
      <!-- 左侧：字段勾选 -->
      <div class="flex-1 border-r border-gray-200 flex flex-col min-w-0">
        <div class="p-3 pb-2">
          <el-input v-model="search" placeholder="搜索" clearable :prefix-icon="Search" />
        </div>
        <div class="px-4 pb-1 flex items-center gap-2 text-xs">
          <span class="text-gray-400">列字段</span>
          <span class="text-blue-600 cursor-pointer hover:text-blue-700" @click="checkAll">全选</span>
        </div>
        <div class="flex-1 overflow-y-auto px-4 py-2">
          <div class="grid grid-cols-3 gap-y-2.5 gap-x-2">
            <el-checkbox
              v-for="col in filteredColumns"
              :key="col.prop"
              :model-value="selectedList.includes(col.prop)"
              :disabled="col.prop === lockedProp"
              @change="toggle(col.prop, $event as boolean)"
            >
              <span class="text-[13px]">{{ col.label }}</span>
            </el-checkbox>
          </div>
        </div>
      </div>

      <!-- 右侧：已选与排序 -->
      <div class="w-52 flex flex-col bg-gray-50/60 shrink-0">
        <div class="px-3 py-2.5 text-sm font-medium text-gray-800">
          已选（{{ selectedList.length }}）
        </div>
        <div class="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          <div
            v-for="(prop, index) in selectedList"
            :key="prop"
            class="flex items-center gap-1.5 px-2 py-1.5 rounded bg-white border border-gray-100 text-[13px] text-gray-700 select-none"
            :class="prop === lockedProp ? 'text-gray-400' : 'cursor-move hover:border-blue-200'"
            :draggable="prop !== lockedProp"
            @dragstart="dragIndex = index"
            @dragover.prevent
            @drop="onDrop(index)"
          >
            <span class="text-gray-300 text-xs leading-none">⠿</span>
            <span class="text-gray-400 w-5 text-right">{{ index + 1 }}</span>
            <span class="truncate">{{ labelOf(prop) }}</span>
          </div>
        </div>
        <div class="px-3 py-2 text-xs text-gray-400 text-center">拖拽可调整顺序</div>
      </div>
    </div>

    <template #footer>
      <div class="flex items-center">
        <el-button @click="handleRestore">恢复默认</el-button>
        <div class="ml-auto">
          <el-button @click="$emit('update:modelValue', false)">取消</el-button>
          <el-button type="primary" @click="handleApply">保存并应用</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

export interface ColumnOption {
  prop: string
  label: string
}

const props = defineProps<{
  modelValue: boolean
  /** 全部可选列（默认顺序） */
  columns: ColumnOption[]
  /** 当前已选列（有序） */
  selected: string[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'apply', selected: string[]): void
  (e: 'reset'): void
}>()

/** 第一列锁定不可取消（如单号/编码列） */
const lockedProp = computed(() => props.columns[0]?.prop ?? '')

const search = ref('')
const selectedList = ref<string[]>([])
const dragIndex = ref(-1)

const filteredColumns = computed(() => {
  const kw = search.value.trim()
  return kw ? props.columns.filter((c) => c.label.includes(kw)) : props.columns
})

function init() {
  search.value = ''
  selectedList.value = [...props.selected]
}

function labelOf(prop: string) {
  return props.columns.find((c) => c.prop === prop)?.label ?? prop
}

function toggle(prop: string, checked: boolean) {
  if (prop === lockedProp.value) return
  if (checked) {
    if (!selectedList.value.includes(prop)) selectedList.value.push(prop)
  } else {
    selectedList.value = selectedList.value.filter((p) => p !== prop)
  }
}

function checkAll() {
  selectedList.value = props.columns.map((c) => c.prop)
}

function onDrop(targetIndex: number) {
  const from = dragIndex.value
  dragIndex.value = -1
  if (from < 0 || from === targetIndex) return
  const list = [...selectedList.value]
  const [moved] = list.splice(from, 1)
  list.splice(targetIndex, 0, moved)
  // 锁定列始终固定在第一位
  const li = list.indexOf(lockedProp.value)
  if (li > 0) {
    list.splice(li, 1)
    list.unshift(lockedProp.value)
  }
  selectedList.value = list
}

function handleApply() {
  emit('apply', [...selectedList.value])
  emit('update:modelValue', false)
}

function handleRestore() {
  emit('reset')
  emit('update:modelValue', false)
}
</script>
