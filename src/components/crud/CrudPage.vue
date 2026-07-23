<template>
  <div>
    <!-- 筛选区：条件 + 查询/重置 紧跟排列 -->
    <div class="bg-white rounded-lg border border-gray-200 px-4 py-3 mb-3">
      <div class="flex flex-wrap items-center gap-x-3 gap-y-2">
        <el-input
          v-if="!config.hideKeyword"
          v-model="query.keyword"
          :placeholder="config.keywordPlaceholder ?? '搜索'"
          clearable
          class="!w-80 keyword-input"
          @keyup.enter="handleSearch"
        >
          <template #prepend>
            <el-select
              v-if="keywordOptions.length"
              v-model="keywordField"
              class="!w-28"
            >
              <el-option
                v-for="opt in keywordOptions"
                :key="opt.value"
                :label="opt.label"
                :value="opt.value"
              />
            </el-select>
            <span v-else>{{ config.keywordLabel ?? '关键词' }}</span>
          </template>
        </el-input>
        <template v-for="filter in config.filters" :key="filter.param">
          <el-select
            v-if="filter.type === 'select'"
            v-model="query[filter.param]"
            :placeholder="filter.label"
            clearable
            :style="{ width: (filter.width ?? 150) + 'px' }"
          >
            <el-option label="全部" value="all" />
            <el-option
              v-for="opt in filter.options"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
          <div
            v-else-if="filter.type === 'daterange'"
            class="flex items-center border border-[var(--el-border-color)] rounded-md overflow-hidden"
          >
            <span class="px-3 text-sm text-gray-500 bg-gray-50 border-r border-[var(--el-border-color)] whitespace-nowrap leading-[30px]">
              {{ filter.label }}
            </span>
            <el-date-picker
              v-model="dateRange"
              type="daterange"
              range-separator="→"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              class="!w-60 date-range-plain"
            />
          </div>
        </template>
        <div class="flex items-center">
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <!-- 操作栏：新增 + 批量操作 独占一行 -->
    <div class="flex items-center gap-3 mb-3">
      <el-button v-if="!config.hideCreate" type="primary" @click="openCreate">
        新增{{ config.entityLabel }}
      </el-button>
      <el-button v-if="!config.hideDelete" :disabled="!selectedRows.length" @click="openBatchDelete">删除</el-button>
      <span v-if="selectedRows.length" class="text-sm text-gray-400">
        已选 <span class="text-gray-700 font-medium">{{ selectedRows.length }}</span> 条信息
      </span>
      <slot name="header-actions" />
      <div class="ml-auto flex items-center gap-1">
        <el-tooltip content="刷新" placement="top">
          <button class="toolbar-icon-btn" @click="loadData">
            <el-icon :size="15"><Refresh /></el-icon>
          </button>
        </el-tooltip>
        <el-tooltip content="导出" placement="top">
          <button class="toolbar-icon-btn" @click="handleExport">
            <el-icon :size="15"><Download /></el-icon>
          </button>
        </el-tooltip>
        <el-tooltip content="列配置" placement="top">
          <button class="toolbar-icon-btn" @click="columnConfigVisible = true">
            <el-icon :size="15"><Setting /></el-icon>
          </button>
        </el-tooltip>
      </div>
    </div>

    <DataTable
      :columns="visibleColumns"
      :data-source="rows"
      :loading="loading"
      :pagination="pagination"
      :operation-width="config.operationWidth ?? 220"
      :selectable="isSelectable"
      :show-summary="hasSummary"
      :summary-method="summaryMethod"
      @page-change="handlePageChange"
      @selection-change="handleSelectionChange"
    >
      <template v-for="col in slotColumns" :key="col.slot" #[col.slot]="{ row, index }">
        <slot :name="col.slot" :row="row" :index="index">
          <span
            v-if="col.prop === linkProp"
            class="text-blue-600 cursor-pointer hover:text-blue-700 hover:underline"
            @click="openDetail(row)"
          >
            {{ row[col.prop] }}
          </span>
          <StatusBadge v-else-if="col.format === 'status'" :status="row[col.prop]" />
          <div
            v-else-if="col.format === 'image'"
            class="w-9 h-9 rounded bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden"
          >
            <img v-if="row[col.prop]" :src="row[col.prop]" class="w-full h-full object-cover" />
            <el-icon v-else :size="16"><Picture /></el-icon>
          </div>
          <span v-else>{{ formatCell(col, row) }}</span>
        </slot>
      </template>

      <template v-if="!config.hideOperations" #operation="{ row }">
        <span v-if="!config.hideDetail" class="op-btn" @click="openDetail(row)">详情</span>
        <span v-if="!config.hideEdit" class="op-btn" @click="openEdit(row)">编辑</span>
        <slot name="extra-operations" :row="row" />
        <span v-if="!config.hideStatusToggle" class="op-btn-gray" @click="handleToggle(row)">
          {{ row.status === 'enabled' ? '禁用' : '启用' }}
        </span>
        <span v-if="!config.hideDelete" class="op-btn-danger" @click="openDelete(row)">删除</span>
      </template>
    </DataTable>

    <!-- 列配置 -->
    <ColumnConfigDialog
      v-model="columnConfigVisible"
      :columns="allColumnOptions"
      :selected="selectedColProps"
      @apply="applyColumnConfig"
      @reset="resetColumnConfig"
    />

    <!-- 新增 / 编辑 -->
    <FormDialog
      v-model="formVisible"
      :title="(editingId ? '编辑' : '新增') + config.entityLabel"
      :width="config.dialogWidth ?? 680"
      :submitting="submitting"
      @submit="handleSubmit"
    >
      <el-form ref="formRef" :model="formModel" :rules="formRules" label-position="top">
        <div v-for="group in config.formGroups" :key="group.title" class="mb-2">
          <h4 class="form-group-title">{{ group.title }}</h4>
          <div class="grid grid-cols-2 gap-x-4">
            <el-form-item
              v-for="field in group.fields"
              :key="field.prop"
              :label="field.label"
              :prop="field.prop"
              :class="{ 'col-span-2': field.full || field.type === 'textarea' }"
            >
              <el-input
                v-if="!field.type || field.type === 'input'"
                v-model="formModel[field.prop]"
                :placeholder="field.placeholder ?? '请输入' + field.label"
                :disabled="!!editingId && field.disabledOnEdit"
              />
              <el-input
                v-else-if="field.type === 'textarea'"
                v-model="formModel[field.prop]"
                type="textarea"
                :rows="3"
                :placeholder="field.placeholder ?? '请输入' + field.label"
              />
              <!-- 数字 + 单位下拉（如净重 g/kg） -->
              <div v-else-if="field.type === 'number' && field.unitProp" class="flex w-full gap-2">
                <el-input-number
                  v-model="formModel[field.prop]"
                  :min="field.min ?? 0"
                  :max="field.max"
                  controls-position="right"
                  class="flex-1"
                  :placeholder="field.placeholder ?? '请输入'"
                />
                <el-select v-model="formModel[field.unitProp]" class="!w-20 shrink-0">
                  <el-option
                    v-for="opt in field.unitOptions ?? weightUnitOptions"
                    :key="opt.value"
                    :label="opt.label"
                    :value="opt.value"
                  />
                </el-select>
              </div>
              <el-input-number
                v-else-if="field.type === 'number'"
                v-model="formModel[field.prop]"
                :min="field.min ?? 0"
                :max="field.max"
                :precision="field.precision"
                :step="field.precision ? Number(`1e-${field.precision}`) : 1"
                controls-position="right"
                class="!w-full"
              />
              <el-select
                v-else-if="field.type === 'select'"
                v-model="formModel[field.prop]"
                :placeholder="field.placeholder ?? '请选择' + field.label"
                filterable
                clearable
                class="!w-full"
              >
                <el-option
                  v-for="opt in field.options"
                  :key="opt.value"
                  :label="opt.label"
                  :value="opt.value"
                />
              </el-select>
              <el-radio-group v-else-if="field.type === 'radio'" v-model="formModel[field.prop]">
                <el-radio v-for="opt in field.options" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </el-radio>
              </el-radio-group>
              <!-- 图片上传占位（原型：本地预览，不上传服务器） -->
              <div v-else-if="field.type === 'image'" class="flex items-center gap-3">
                <label
                  class="w-20 h-20 rounded-md border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors overflow-hidden bg-gray-50"
                >
                  <img
                    v-if="formModel[field.prop]"
                    :src="formModel[field.prop]"
                    class="w-full h-full object-cover"
                  />
                  <span v-else class="text-2xl text-gray-300 font-light">+</span>
                  <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onImagePick($event, field.prop)" />
                </label>
                <div class="text-xs text-gray-400 leading-relaxed">
                  支持 jpg / png / webp
                  <div v-if="formModel[field.prop]">
                    <span class="text-red-500 cursor-pointer hover:underline" @click="formModel[field.prop] = ''">移除图片</span>
                  </div>
                </div>
              </div>
              <!-- 附件上传占位（原型：仅记录文件名） -->
              <div v-else-if="field.type === 'file'" class="w-full">
                <div class="flex items-center gap-2">
                  <label class="inline-flex">
                    <span class="el-button el-button--default cursor-pointer">上传附件</span>
                    <input type="file" accept=".xls,.xlsx,.pdf" class="hidden" @change="onFilePick($event, field.prop)" />
                  </label>
                  <span class="text-xs text-gray-400">支持 xls / xlsx / pdf</span>
                </div>
                <div v-if="formModel[field.prop]" class="mt-2 flex items-center gap-2 text-sm text-gray-700 bg-gray-50 rounded px-2.5 py-1.5 w-fit">
                  <el-icon :size="14" class="text-gray-400"><Document /></el-icon>
                  {{ formModel[field.prop] }}
                  <span class="text-xs text-blue-600 cursor-pointer hover:underline" @click="previewAttachment(formModel[field.prop])">预览</span>
                  <span class="text-xs text-blue-600 cursor-pointer hover:underline" @click="downloadAttachment(formModel[field.prop])">下载</span>
                  <el-icon :size="13" class="text-gray-400 cursor-pointer hover:text-red-500" @click="formModel[field.prop] = ''"><Close /></el-icon>
                </div>
              </div>
              <el-date-picker
                v-else-if="field.type === 'date'"
                v-model="formModel[field.prop]"
                type="date"
                value-format="YYYY-MM-DD"
                :placeholder="'请选择' + field.label"
                class="!w-full"
              />
              <el-switch v-else-if="field.type === 'switch'" v-model="formModel[field.prop]" />
            </el-form-item>
          </div>
        </div>
      </el-form>
    </FormDialog>

    <!-- 详情抽屉 -->
    <DetailDrawer
      v-model="detailVisible"
      :title="config.entityLabel + '详情'"
      :size="config.drawerSize ?? 640"
    >
      <template v-if="detailRow">
        <div v-for="group in config.detailGroups" :key="group.title" class="detail-card">
          <h4 class="form-group-title">{{ group.title }}</h4>
          <div class="grid grid-cols-2 gap-x-4 gap-y-3">
            <div
              v-for="item in group.items"
              :key="item.prop"
              :class="{ 'col-span-2': item.full }"
            >
              <div class="text-xs text-gray-400 mb-0.5">{{ item.label }}</div>
              <StatusBadge v-if="item.format === 'status'" :status="detailRow[item.prop]" />
              <div v-else-if="item.big" class="text-xl font-semibold text-gray-900">
                {{ formatValue(item, detailRow[item.prop]) }}
              </div>
              <div v-else class="text-sm text-gray-700">
                {{ formatValue(item, detailRow[item.prop]) }}
              </div>
            </div>
          </div>
        </div>
        <slot name="detail-extra" :row="detailRow" />
      </template>
    </DetailDrawer>

    <!-- 删除确认 -->
    <ConfirmDialog
      v-model="deleteVisible"
      title="删除确认"
      danger
      confirm-text="确认删除"
      :message="deleteMessage"
      :submitting="submitting"
      @confirm="handleDelete"
    />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { Close, Document, Download, Picture, Refresh, Setting } from '@element-plus/icons-vue'
import DataTable from '@/components/DataTable.vue'
import FormDialog from '@/components/FormDialog.vue'
import DetailDrawer from '@/components/DetailDrawer.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ColumnConfigDialog from './ColumnConfigDialog.vue'
import type { CrudApi } from '@/mock/api'
import type { BaseEntity, ListParams } from '@/types'
import type { CrudColumn, CrudPageConfig, DetailItem } from './types'
import { formatCurrency, formatDate, formatDateTime, formatNumber } from '@/utils/format'

const props = defineProps<{
  config: CrudPageConfig
  api: CrudApi<any>
}>()

const emit = defineEmits<{
  (e: 'create'): void
  (e: 'edit', row: any): void
  (e: 'detail', row: any): void
  (e: 'selection-change', rows: BaseEntity[]): void
}>()

const route = useRoute()
const router = useRouter()

// ---------------- 列表 ----------------
const rows = ref<BaseEntity[]>([])
const loading = ref(false)
const query = reactive<ListParams>({ keyword: '', status: '', page: 1, pageSize: 10 })
const dateRange = ref<[string, string] | null>(null)
const total = ref(0)
const selectedRows = ref<BaseEntity[]>([])

const isSelectable = computed(() =>
  props.config.selectable !== undefined ? props.config.selectable : !props.config.hideDelete,
)

/** 关键词字段下拉：默认选中第一项 */
const keywordOptions = computed(() => props.config.keywordOptions ?? [])
const keywordField = ref<string>(String(keywordOptions.value[0]?.value ?? ''))

const pagination = computed(() => ({
  page: query.page ?? 1,
  pageSize: query.pageSize ?? 10,
  total: total.value,
}))

// ---------------- 列配置 ----------------
const COL_STORAGE_KEY = `erp_cols_${route.path}`
const columnConfigVisible = ref(false)

const allColumnOptions = computed(() =>
  props.config.columns.map((c) => ({ prop: c.prop, label: c.label })),
)
const defaultColProps = computed(() => props.config.columns.map((c) => c.prop))

function loadStoredCols(): string[] {
  try {
    const raw = localStorage.getItem(COL_STORAGE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as { defaults?: string[]; selected?: string[] }
      // 仅当保存时的默认列与当前页面一致时才沿用用户配置；
      // 页面字段升级（默认列变化）或旧格式数据一律作废，避免展示过期列集合
      if (
        Array.isArray(parsed?.defaults) &&
        Array.isArray(parsed?.selected) &&
        parsed.defaults.join(',') === defaultColProps.value.join(',')
      ) {
        const valid = parsed.selected.filter((p) => defaultColProps.value.includes(p))
        if (valid.length) return valid
      }
      localStorage.removeItem(COL_STORAGE_KEY)
    }
  } catch {
    /* ignore */
  }
  return [...defaultColProps.value]
}

const selectedColProps = ref<string[]>(loadStoredCols())

/** 按用户配置过滤 + 排序后的可见列 */
const visibleColumns = computed<CrudColumn[]>(() =>
  selectedColProps.value
    .map((prop) => props.config.columns.find((c) => c.prop === prop))
    .filter((c): c is CrudColumn => !!c)
    .map((c) => ({ ...c, slot: c.slot ?? (c.format || c.prop === linkProp.value ? `col-${c.prop}` : undefined) })),
)

/** 首个可点击编码列渲染为蓝色链接（领星风格），点击打开详情 */
const linkProp = computed(() => {
  if (props.config.hideDetail) return ''
  return (
    props.config.columns.find((c) => c.format !== 'image' && !c.prop.startsWith('_') && !c.slot)?.prop ??
    props.config.columns.find((c) => c.format !== 'image' && !c.prop.startsWith('_'))?.prop ??
    ''
  )
})

/** 需要走插槽渲染的列 */
const slotColumns = computed(() =>
  visibleColumns.value.filter((c): c is CrudColumn & { slot: string } => !!c.slot),
)

function applyColumnConfig(selected: string[]) {
  selectedColProps.value = selected
  localStorage.setItem(
    COL_STORAGE_KEY,
    JSON.stringify({ defaults: defaultColProps.value, selected }),
  )
  ElMessage.success('列配置已应用')
}

function resetColumnConfig() {
  selectedColProps.value = [...defaultColProps.value]
  localStorage.removeItem(COL_STORAGE_KEY)
  ElMessage.success('已恢复默认列配置')
}

// ---------------- 合计行 ----------------
const summaryProps = computed(() =>
  visibleColumns.value
    .filter((c) => c.format === 'currency' || c.format === 'number')
    .map((c) => c.prop),
)
const hasSummary = computed(() => summaryProps.value.length > 0)

function summaryMethod(param: { columns: any[]; data: any[] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 1) return '总计'
    const def = visibleColumns.value.find((c) => c.prop === col.property)
    if (!def || !summaryProps.value.includes(def.prop)) return ''
    const sum = data.reduce((acc, row) => acc + (Number(row[def.prop]) || 0), 0)
    return def.format === 'currency' ? formatCurrency(sum) : formatNumber(sum)
  })
}

function handleSelectionChange(rows: BaseEntity[]) {
  selectedRows.value = rows
  emit('selection-change', rows)
}

// ---------------- 查询 ----------------
async function loadData() {
  loading.value = true
  try {
    const params: ListParams = { ...query }
    if (keywordField.value) {
      params.keywordField = keywordField.value
    }
    if (dateRange.value) {
      params.dateFrom = dateRange.value[0]
      params.dateTo = dateRange.value[1]
    }
    const res = await props.api.list(params)
    rows.value = res.list
    total.value = res.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  query.page = 1
  loadData()
}

function handleReset() {
  Object.keys(query).forEach((key) => {
    if (key === 'page') query.page = 1
    else if (key === 'pageSize') query.pageSize = 10
    else if (key === 'status') query.status = ''
    else if (key === 'keyword') query.keyword = ''
    else delete query[key]
  })
  dateRange.value = null
  keywordField.value = String(keywordOptions.value[0]?.value ?? '')
  loadData()
}

function handlePageChange(page: number) {
  query.page = page
  loadData()
}

function handleExport() {
  ElMessage.info('导出任务已提交，可在顶部「下载中心」查看进度（原型预留入口）')
}

// ---------------- 格式化 ----------------
function applyFormat(format: string | undefined, value: unknown): string {
  switch (format) {
    case 'currency':
      return formatCurrency(value as number)
    case 'datetime':
      return formatDateTime(value as string)
    case 'date':
      return formatDate(value as string)
    case 'number':
      return formatNumber(value as number)
    default:
      if (Array.isArray(value)) return value.length ? value.join('; ') : '-'
      return value === undefined || value === null || value === '' ? '-' : String(value)
  }
}

function formatCell(col: CrudColumn, row: Record<string, unknown>): string {
  return applyFormat(col.format, row[col.prop])
}

function formatValue(item: DetailItem, value: unknown): string {
  return applyFormat(item.format, value)
}

// ---------------- 新增 / 编辑 ----------------
const formVisible = ref(false)
const formRef = ref<FormInstance>()
const formModel = reactive<Record<string, any>>({})
const editingId = ref<number | null>(null)
const submitting = ref(false)

const formRules = computed<FormRules>(() => {
  const rules: FormRules = {}
  props.config.formGroups.forEach((group) =>
    group.fields.forEach((field) => {
      if (field.required) {
        rules[field.prop] = [
          {
            required: true,
            message: `请${field.type === 'select' || field.type === 'date' ? '选择' : '输入'}${field.label}`,
            trigger: field.type === 'select' || field.type === 'date' ? 'change' : 'blur',
          },
        ]
      }
    }),
  )
  return rules
})

function resetForm() {
  Object.keys(formModel).forEach((key) => delete formModel[key])
  props.config.formGroups.forEach((group) =>
    group.fields.forEach((field) => {
      formModel[field.prop] = field.type === 'number' ? 0 : field.type === 'switch' ? false : ''
      if (field.unitProp && !formModel[field.unitProp]) {
        formModel[field.unitProp] = String(field.unitOptions?.[0]?.value ?? 'g')
      }
    }),
  )
  Object.assign(formModel, props.config.createDefaults ?? {})
}

/** 重量单位默认选项 */
const weightUnitOptions = [
  { label: 'g', value: 'g' },
  { label: 'kg', value: 'kg' },
]

/** 图片选择：本地预览（原型不上传服务器） */
function onImagePick(event: Event, prop: string) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    formModel[prop] = reader.result as string
  }
  reader.readAsDataURL(file)
  ;(event.target as HTMLInputElement).value = ''
}

/** 附件选择：仅记录文件名（原型不上传服务器） */
function onFilePick(event: Event, prop: string) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  formModel[prop] = file.name
  ;(event.target as HTMLInputElement).value = ''
}

function previewAttachment(name: string) {
  ElMessage.info(`预览「${name}」：原型环境未存储文件内容，接入后端后支持在线预览`)
}

function downloadAttachment(name: string) {
  ElMessage.info(`下载「${name}」：原型环境未存储文件内容，接入后端后支持下载`)
}

function openCreate() {
  if (props.config.customForm) {
    emit('create')
    return
  }
  editingId.value = null
  resetForm()
  formVisible.value = true
}

function openEdit(row: BaseEntity) {
  if (props.config.customForm) {
    emit('edit', row)
    return
  }
  editingId.value = row.id
  resetForm()
  Object.assign(formModel, row)
  formVisible.value = true
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editingId.value) {
      await props.api.update(editingId.value, { ...formModel })
      ElMessage.success('保存成功')
    } else {
      const payload: Record<string, any> = { status: 'enabled', ...formModel }
      // 系统生成字段（如编码）：为空时自动生成
      for (const [prop, gen] of Object.entries(props.config.generateOnCreate ?? {})) {
        if (!payload[prop]) payload[prop] = gen()
      }
      await props.api.create(payload)
      ElMessage.success('新增成功')
      query.page = 1
    }
    formVisible.value = false
    loadData()
  } finally {
    submitting.value = false
  }
}

// ---------------- 详情 ----------------
const detailVisible = ref(false)
const detailRow = ref<Record<string, any> | null>(null)

function openDetail(row: BaseEntity) {
  if (props.config.customDetail) {
    emit('detail', row)
    return
  }
  // 模块详情：系统内新页签打开
  if (props.config.moduleKey) {
    router.push(`/detail/${props.config.moduleKey}/${row.id}`)
    return
  }
  if (props.config.detailRouteName) {
    const detailRoute = router.resolve({ name: props.config.detailRouteName, params: { id: row.id } })
    router.push(detailRoute.path)
    return
  }
  detailRow.value = row as Record<string, any>
  detailVisible.value = true
}

// ---------------- 启用 / 禁用（即时切换，无需确认） ----------------
async function handleToggle(row: BaseEntity) {
  const item = await props.api.toggleStatus(row.id)
  ElMessage.success(item.status === 'enabled' ? '已启用' : '已禁用')
  loadData()
}

// ---------------- 删除（单条 / 批量） ----------------
const deleteVisible = ref(false)
const deletingRow = ref<BaseEntity | null>(null)
const batchDeleting = ref(false)

const deleteMessage = computed(() => {
  if (batchDeleting.value) {
    return `确定删除选中的 ${selectedRows.value.length} 条${props.config.entityLabel}数据吗？删除后数据不可恢复，请谨慎操作。`
  }
  const name = (deletingRow.value as Record<string, any>)?.name ?? ''
  return (
    props.config.deleteMessage ??
    `确定删除${props.config.entityLabel}「${name}」吗？删除后数据不可恢复，请谨慎操作。`
  )
})

function openDelete(row: BaseEntity) {
  batchDeleting.value = false
  deletingRow.value = row
  deleteVisible.value = true
}

function openBatchDelete() {
  if (!selectedRows.value.length) return
  batchDeleting.value = true
  deleteVisible.value = true
}

async function handleDelete() {
  submitting.value = true
  try {
    if (batchDeleting.value) {
      for (const row of selectedRows.value) {
        await props.api.remove(row.id)
      }
      ElMessage.success(`已删除 ${selectedRows.value.length} 条数据`)
      selectedRows.value = []
    } else {
      if (!deletingRow.value) return
      await props.api.remove(deletingRow.value.id)
      ElMessage.success('删除成功')
    }
    deleteVisible.value = false
    loadData()
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  // 从路由带入筛选条件（如银行流水按银行编号跳转）
  for (const filter of props.config.filters ?? []) {
    const v = route.query[filter.param]
    if (typeof v === 'string' && v) query[filter.param] = v
  }
  if (typeof route.query.keyword === 'string' && route.query.keyword) {
    query.keyword = route.query.keyword
  }
  if (typeof route.query.keywordField === 'string' && route.query.keywordField) {
    keywordField.value = route.query.keywordField
  }

  await loadData()
  // 从详情页「编辑」跳转而来：自动打开编辑弹窗
  const editId = Number(route.query.edit)
  if (editId && !props.config.hideEdit) {
    const row = await props.api.getById(editId)
    if (row) openEdit(row)
    router.replace({ query: {} })
  }
})

defineExpose({ loadData, openDetail, openCreate, openEdit, openDelete, selectedRows })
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
