<template>
  <el-dialog
    :model-value="modelValue"
    :title="editingId ? '编辑SPU' : '添加SPU'"
    width="1240px"
    top="4vh"
    :close-on-click-modal="false"
    destroy-on-close
    class="spu-form-dialog"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="border border-gray-200 rounded-md">
      <el-form ref="formRef" :model="form" :rules="rules" label-position="right" label-width="96px">
        <!-- 头部：商品图片 + 关键识别字段 -->
        <div class="flex gap-6 px-5 pt-5 pb-1">
          <label
            class="w-24 h-24 shrink-0 rounded-md border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors overflow-hidden bg-white"
          >
            <img v-if="form.image" :src="form.image" class="w-full h-full object-cover" />
            <span v-else class="text-3xl text-gray-300 font-light">+</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onImagePick" />
          </label>
          <div class="flex-1 grid grid-cols-3 gap-x-6">
            <el-form-item label="SPU" prop="spu" required>
              <el-input v-model="form.spu" placeholder="仅可使用字母/数字/短杠/下划线" />
            </el-form-item>
            <el-form-item label="中文款名" prop="nameCn" required>
              <el-input v-model="form.nameCn" placeholder="请输入" />
            </el-form-item>
            <el-form-item label="英文款名" prop="nameEn" required>
              <el-input v-model="form.nameEn" placeholder="请输入" />
            </el-form-item>
          </div>
        </div>

        <el-tabs v-model="activeTab" class="spu-tabs px-5">
          <!-- ================ 基础信息 ================ -->
          <el-tab-pane label="基础信息" name="base">
            <h4 class="spu-section-title">基本信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="分类" prop="category">
                <el-select v-model="form.category" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="品牌" prop="brand">
                <el-select v-model="form.brand" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in brandOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="单位" prop="unit">
                <el-select v-model="form.unit" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in unitOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="状态" prop="bizStatus">
                <el-select v-model="form.bizStatus" placeholder="请输入" clearable class="!w-full">
                  <el-option v-for="opt in bizStatusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="开发人" prop="developer">
                <el-select v-model="form.developer" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="产品负责人" prop="owner">
                <el-select v-model="form.owner" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="分配店铺" prop="shopList" class="col-span-2">
                <el-select v-model="form.shopList" placeholder="请输入" filterable clearable multiple class="!w-full">
                  <el-option v-for="opt in shopOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="附件" class="col-span-4">
                <div class="flex items-center gap-3">
                  <label class="inline-flex items-center gap-1 text-blue-600 cursor-pointer hover:text-blue-700 text-sm">
                    <el-icon :size="14"><Upload /></el-icon>
                    上传附件
                    <input type="file" accept=".xls,.xlsx,.pdf,.doc,.docx" class="hidden" @change="onFilePick" />
                  </label>
                  <span
                    v-if="form.attachment"
                    class="inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 rounded px-2 py-0.5"
                  >
                    <el-icon :size="13" class="text-gray-400"><Paperclip /></el-icon>
                    {{ form.attachment }}
                    <el-icon :size="13" class="text-gray-400 cursor-pointer hover:text-red-500" @click="form.attachment = ''">
                      <Close />
                    </el-icon>
                  </span>
                </div>
              </el-form-item>
            </div>

            <h4 class="spu-section-title flex items-center gap-3">
              规格信息
              <el-radio-group v-model="form.unitSystem" size="small" @change="onUnitSystemChange">
                <el-radio-button value="METRIC">公制</el-radio-button>
                <el-radio-button value="IMPERIAL">英制</el-radio-button>
              </el-radio-group>
            </h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="单品净重">
                <NumberWithUnit v-model="form.netWeight" v-model:unit="form.netWeightUnit" :units="currentWeightUnits" />
              </el-form-item>
              <el-form-item label="单品毛重">
                <NumberWithUnit v-model="form.grossWeight" v-model:unit="form.grossWeightUnit" :units="currentWeightUnits" />
              </el-form-item>
              <el-form-item label="单品尺寸">
                <SizeInput v-model:l="form.sizeL" v-model:w="form.sizeW" v-model:h="form.sizeH" :unit="sizeUnit" />
              </el-form-item>
              <el-form-item label="包装尺寸">
                <SizeInput v-model:l="form.packL" v-model:w="form.packW" v-model:h="form.packH" :unit="sizeUnit" />
              </el-form-item>
              <el-form-item label="单箱净重">
                <NumberWithUnit v-model="form.boxNetWeight" v-model:unit="form.boxNetWeightUnit" :units="currentWeightUnits" />
              </el-form-item>
              <el-form-item label="单箱毛重">
                <NumberWithUnit v-model="form.boxGrossWeight" v-model:unit="form.boxGrossWeightUnit" :units="currentWeightUnits" />
              </el-form-item>
              <el-form-item label="单箱数量">
                <div class="suffix-input-wrap">
                  <el-input v-model.number="form.boxQty" placeholder="请输入" />
                  <span class="suffix-tag">pcs</span>
                </div>
              </el-form-item>
              <el-form-item label="单箱尺寸">
                <SizeInput v-model:l="form.boxL" v-model:w="form.boxW" v-model:h="form.boxH" :unit="sizeUnit" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ================ 款式属性 ================ -->
          <el-tab-pane label="款式属性" name="style">
            <div class="flex items-center justify-between mb-3">
              <h4 class="spu-section-title !mb-0">已选属性</h4>
              <span class="text-blue-600 text-sm cursor-pointer hover:underline" @click="openAttrEditor">编辑</span>
            </div>
            <div v-if="form.selectedAttrs.length" class="space-y-2 mb-4 text-sm text-gray-700">
              <div v-for="attr in form.selectedAttrs" :key="attr.name" class="flex gap-2">
                <span class="text-gray-500 w-20 shrink-0">{{ attr.name }}</span>
                <span>{{ attr.values.join('、') }}</span>
              </div>
            </div>
            <div v-else class="text-sm text-gray-400 mb-4">暂未选择属性，点击「编辑」配置</div>
            <div class="flex items-center gap-2 mb-6">
              <el-button @click="regenerateSkus">重新生成产品</el-button>
              <el-button @click="linkExistingSku">关联已有产品</el-button>
            </div>

            <div class="flex items-center justify-between mb-3">
              <h4 class="spu-section-title !mb-0">包含产品</h4>
              <div class="flex items-center gap-4">
                <el-checkbox v-model="form.applySpuInfoToSku">应用SPU基础信息至新生成的SKU</el-checkbox>
                <el-button type="primary" :disabled="!selectedSkuRows.length" @click="batchRemoveSkus">批量移除</el-button>
              </div>
            </div>
            <el-table
              :data="form.skuRows"
              border
              size="small"
              class="mb-2"
              @selection-change="selectedSkuRows = $event"
            >
              <el-table-column type="selection" width="44" align="center" />
              <el-table-column label="图片" width="70" align="center">
                <template #default="{ row }">
                  <label
                    class="inline-flex w-10 h-10 rounded border border-gray-200 bg-gray-50 items-center justify-center cursor-pointer overflow-hidden text-xs text-gray-400"
                  >
                    <img v-if="row.image" :src="row.image" class="w-full h-full object-cover" />
                    <span v-else>无图</span>
                    <input type="file" accept="image/*" class="hidden" @change="onSkuImagePick(row, $event)" />
                  </label>
                </template>
              </el-table-column>
              <el-table-column label="SKU" min-width="120">
                <template #default="{ row }">
                  <el-input v-model="row.sku" placeholder="请输入" />
                </template>
              </el-table-column>
              <el-table-column label="品名" min-width="140">
                <template #default="{ row }">
                  <el-input v-model="row.nameCn" placeholder="请输入" />
                </template>
              </el-table-column>
              <el-table-column label="属性" min-width="220">
                <template #default="{ row }">
                  <div class="flex flex-wrap gap-1.5 py-1">
                    <el-select
                      v-for="attr in form.selectedAttrs"
                      :key="attr.name"
                      v-model="row.attrValues[attr.name]"
                      placeholder="请选择"
                      size="small"
                      class="!w-[110px]"
                    >
                      <el-option v-for="v in attr.values" :key="v" :label="v" :value="v" />
                    </el-select>
                    <span v-if="!form.selectedAttrs.length" class="text-gray-400 text-xs">请先选择属性</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="70" align="center">
                <template #default="{ $index }">
                  <span class="text-blue-600 text-sm cursor-pointer hover:underline" @click="form.skuRows.splice($index, 1)">
                    移除
                  </span>
                </template>
              </el-table-column>
            </el-table>
            <el-button size="small" @click="addSkuRow">+</el-button>
          </el-tab-pane>

          <!-- ================ 财务信息 ================ -->
          <el-tab-pane label="财务信息" name="finance">
            <h4 class="spu-section-title">主体信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="采购主体" prop="purchaseEntity" required>
                <el-select v-model="form.purchaseEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="报关主体">
                <el-select v-model="form.customsEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="销售主体">
                <el-select v-model="form.salesEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="财务负责人">
                <el-select v-model="form.financeOwner" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ================ 合规认证 ================ -->
          <el-tab-pane label="合规认证" name="cert">
            <h4 class="spu-section-title">认证信息</h4>
            <el-table :data="form.certifications" border size="small" class="mb-3">
              <el-table-column label="认证类型" min-width="110">
                <template #default="{ row }"><el-input v-model="row.certType" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="认证机构" min-width="140">
                <template #default="{ row }"><el-input v-model="row.certOrg" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="国家" width="120">
                <template #default="{ row }">
                  <el-select v-model="row.country" placeholder="请输入" filterable clearable class="!w-full">
                    <el-option v-for="opt in countryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="申请公司" min-width="140">
                <template #default="{ row }"><el-input v-model="row.applyCompany" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="测试时间" width="150">
                <template #default="{ row }">
                  <el-date-picker v-model="row.testDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-full" />
                </template>
              </el-table-column>
              <el-table-column label="发布时间" width="150">
                <template #default="{ row }">
                  <el-date-picker v-model="row.publishDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-full" />
                </template>
              </el-table-column>
              <el-table-column label="证书编号" min-width="120">
                <template #default="{ row }"><el-input v-model="row.certNo" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="附件" width="120">
                <template #default="{ row }">
                  <span
                    v-if="row.attachment"
                    class="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 rounded px-1.5 py-0.5 max-w-full"
                  >
                    <span class="truncate">{{ row.attachment }}</span>
                    <el-icon :size="12" class="text-gray-400 cursor-pointer hover:text-red-500 shrink-0" @click="row.attachment = ''">
                      <Close />
                    </el-icon>
                  </span>
                  <label v-else class="text-blue-600 text-xs cursor-pointer hover:underline">
                    上传附件
                    <input type="file" class="hidden" @change="onCertFilePick(row, $event)" />
                  </label>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="70" align="center">
                <template #default="{ $index }">
                  <span class="text-red-500 text-sm cursor-pointer hover:underline" @click="form.certifications.splice($index, 1)">
                    删除
                  </span>
                </template>
              </el-table-column>
            </el-table>
            <el-button size="small" @click="addCertification">+ 添加认证</el-button>
          </el-tab-pane>
        </el-tabs>
      </el-form>
    </div>

    <template #footer>
      <div class="flex justify-center gap-3 pb-1">
        <el-button @click="$emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">确定</el-button>
      </div>
    </template>
  </el-dialog>

  <!-- 编辑已选属性 -->
  <el-dialog v-model="attrEditorVisible" title="编辑已选属性" width="560px" append-to-body :close-on-click-modal="false">
    <div class="space-y-4 max-h-[50vh] overflow-y-auto pr-1">
      <div v-for="(item, idx) in attrDraft" :key="idx" class="border border-gray-200 rounded-md p-3">
        <div class="flex items-center gap-2 mb-2">
          <el-select v-model="item.name" placeholder="选择属性" filterable class="flex-1" @change="onDraftAttrChange(item)">
            <el-option
              v-for="opt in attributeOptions"
              :key="opt.name"
              :label="opt.name"
              :value="opt.name"
              :disabled="attrDraft.some((a, i) => i !== idx && a.name === opt.name)"
            />
          </el-select>
          <span class="text-red-500 text-sm cursor-pointer shrink-0" @click="attrDraft.splice(idx, 1)">删除</span>
        </div>
        <el-select
          v-model="item.values"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          placeholder="选择属性值"
          class="!w-full"
          :disabled="!item.name"
        >
          <el-option v-for="v in attrValueMap[item.name] ?? []" :key="v" :label="v" :value="v" />
        </el-select>
      </div>
      <el-button size="small" @click="attrDraft.push({ name: '', values: [] })">+ 添加属性</el-button>
    </div>
    <template #footer>
      <el-button @click="attrEditorVisible = false">取消</el-button>
      <el-button type="primary" @click="confirmAttrEditor">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, defineComponent, h, reactive, ref, watch } from 'vue'
import type { PropType } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElInput, ElMessage, ElMessageBox, ElOption, ElSelect } from 'element-plus'
import { Close, Paperclip, Upload } from '@element-plus/icons-vue'
import type { Certification, Spu, SpuSelectedAttr, SpuSkuRow } from '@/types'
import type { OptionItem } from '@/components/crud/types'
import { attributes, shops } from '@/mock/data'
import {
  brandOptions,
  categoryOptions,
  companyOptions,
  countryOptions,
  unitOptions,
  userOptions,
  weightUnits,
} from './skuOptions'

const bizStatusOptions: OptionItem[] = [
  { label: '开发中', value: '开发中' },
  { label: '在售', value: '在售' },
  { label: '清仓', value: '清仓' },
  { label: '停售', value: '停售' },
]

const shopOptions: OptionItem[] = shops.map((s) => ({ label: s.name, value: s.name }))

const imperialWeightUnits: OptionItem[] = [
  { label: 'oz', value: 'oz' },
  { label: 'lb', value: 'lb' },
]

/** 属性名 → 可选值（取「中文名-简码」中的中文名） */
function parseAttrValues(raw: string): string[] {
  return raw
    .split(';')
    .map((s) => s.trim().split('-')[0]?.trim())
    .filter(Boolean) as string[]
}

const attributeOptions = attributes.map((a) => ({ name: a.name, values: parseAttrValues(a.values) }))
const attrValueMap = Object.fromEntries(attributeOptions.map((a) => [a.name, a.values])) as Record<string, string[]>

const NumberWithUnit = defineComponent({
  props: {
    modelValue: { type: [Number, null] as PropType<number | null>, default: null },
    unit: { type: String, default: '' },
    units: { type: Array as PropType<OptionItem[]>, required: true },
    unitWidth: { type: String, default: '64' },
  },
  emits: ['update:modelValue', 'update:unit'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'flex w-full' }, [
        h(ElInput, {
          modelValue: props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue),
          placeholder: '请输入',
          class: 'flex-1 number-unit-input',
          'onUpdate:modelValue': (v: string) => {
            const n = v === '' ? null : Number(v)
            emit('update:modelValue', n === null || Number.isNaN(n) ? null : n)
          },
        }),
        h(
          ElSelect,
          {
            modelValue: props.unit,
            class: 'number-unit-select shrink-0',
            style: { width: props.unitWidth + 'px' },
            'onUpdate:modelValue': (v: string) => emit('update:unit', v),
          },
          () => props.units.map((u) => h(ElOption, { key: u.value, label: u.label, value: u.value })),
        ),
      ])
  },
})

const SizeInput = defineComponent({
  props: {
    l: { type: [Number, null] as PropType<number | null>, default: null },
    w: { type: [Number, null] as PropType<number | null>, default: null },
    h: { type: [Number, null] as PropType<number | null>, default: null },
    unit: { type: String, default: 'cm' },
  },
  emits: ['update:l', 'update:w', 'update:h'],
  setup(props, { emit }) {
    const cell = (key: 'l' | 'w' | 'h', placeholder: string) =>
      h(ElInput, {
        modelValue: props[key] === null || props[key] === undefined ? '' : String(props[key]),
        placeholder,
        class: 'size-cell',
        'onUpdate:modelValue': (v: string) => {
          const n = v === '' ? null : Number(v)
          emit(`update:${key}`, n === null || Number.isNaN(n) ? null : n)
        },
      })
    return () =>
      h('div', { class: 'size-input-wrap flex w-full items-stretch' }, [
        cell('l', '长'),
        cell('w', '宽'),
        cell('h', '高'),
        h('span', { class: 'suffix-tag' }, props.unit),
      ])
  },
})

const props = defineProps<{
  modelValue: boolean
  editingId: number | null
  initial?: Partial<Spu> | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit', payload: Record<string, any>): void
}>()

const activeTab = ref('base')
const formRef = ref<FormInstance>()
const attrEditorVisible = ref(false)
const attrDraft = ref<SpuSelectedAttr[]>([])
const selectedSkuRows = ref<SpuSkuRow[]>([])

const currentWeightUnits = computed(() => (form.unitSystem === 'IMPERIAL' ? imperialWeightUnits : weightUnits))
const sizeUnit = computed(() => (form.unitSystem === 'IMPERIAL' ? 'in' : 'cm'))

function emptyCertification(): Certification {
  return {
    certType: '',
    certOrg: '',
    country: '',
    applyCompany: '',
    testDate: '',
    publishDate: '',
    certNo: '',
    attachment: '',
  }
}

function defaults(): Record<string, any> {
  return {
    image: '',
    spu: '',
    nameCn: '',
    nameEn: '',
    category: '',
    brand: '',
    unit: '',
    bizStatus: '开发中',
    developer: '',
    owner: '',
    shopList: [] as string[],
    attachment: '',
    unitSystem: 'METRIC',
    netWeight: null,
    netWeightUnit: 'g',
    grossWeight: null,
    grossWeightUnit: 'g',
    boxNetWeight: null,
    boxNetWeightUnit: 'g',
    boxGrossWeight: null,
    boxGrossWeightUnit: 'g',
    sizeL: null,
    sizeW: null,
    sizeH: null,
    packL: null,
    packW: null,
    packH: null,
    boxL: null,
    boxW: null,
    boxH: null,
    boxQty: null,
    applySpuInfoToSku: false,
    selectedAttrs: [] as SpuSelectedAttr[],
    skuRows: [] as SpuSkuRow[],
    purchaseEntity: '',
    customsEntity: '',
    salesEntity: '',
    financeOwner: '',
    images: [] as string[],
    certifications: [] as Certification[],
  }
}

const form = reactive<Record<string, any>>(defaults())

function emptySkuRow(): SpuSkuRow {
  const attrValues: Record<string, string> = {}
  for (const a of form.selectedAttrs as SpuSelectedAttr[]) attrValues[a.name] = a.values[0] ?? ''
  return { image: '', sku: '', nameCn: '', attrValues }
}

function onUnitSystemChange(sys: string | number | boolean | undefined) {
  const w = sys === 'IMPERIAL' ? 'oz' : 'g'
  form.netWeightUnit = w
  form.grossWeightUnit = w
  form.boxNetWeightUnit = w
  form.boxGrossWeightUnit = w
}

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    activeTab.value = 'base'
    selectedSkuRows.value = []
    Object.assign(form, defaults())
    if (props.initial) {
      const clone = JSON.parse(JSON.stringify(props.initial))
      Object.assign(form, clone)
      form.shopList = clone.shops ? String(clone.shops).split(/[,，]/).map((s: string) => s.trim()).filter(Boolean) : []
      if (!form.selectedAttrs) form.selectedAttrs = []
      if (!form.skuRows) form.skuRows = []
      if (!form.certifications) form.certifications = []
      if (!form.images) form.images = []
      if (!form.netWeightUnit) form.netWeightUnit = 'g'
      if (!form.grossWeightUnit) form.grossWeightUnit = 'g'
      if (!form.boxNetWeightUnit) form.boxNetWeightUnit = 'g'
      if (!form.boxGrossWeightUnit) form.boxGrossWeightUnit = 'g'
      if (!form.bizStatus) form.bizStatus = '开发中'
    }
  },
)

const rules: FormRules = {
  spu: [
    { required: true, message: '请输入SPU', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9_-]+$/, message: '仅可使用字母/数字/短杠/下划线', trigger: 'blur' },
  ],
  nameCn: [{ required: true, message: '请输入中文款名', trigger: 'blur' }],
  nameEn: [{ required: true, message: '请输入英文款名', trigger: 'blur' }],
  purchaseEntity: [{ required: true, message: '请选择采购主体', trigger: 'change' }],
}

const fieldTabMap: Record<string, string> = {
  purchaseEntity: 'finance',
}

function openAttrEditor() {
  attrDraft.value = form.selectedAttrs.length
    ? JSON.parse(JSON.stringify(form.selectedAttrs))
    : [{ name: '', values: [] }]
  attrEditorVisible.value = true
}

function onDraftAttrChange(item: SpuSelectedAttr) {
  item.values = []
}

function confirmAttrEditor() {
  const next = attrDraft.value
    .filter((a) => a.name && a.values.length)
    .map((a) => ({ name: a.name, values: [...a.values] }))
  form.selectedAttrs = next
  // 同步行内属性键
  for (const row of form.skuRows as SpuSkuRow[]) {
    const nextValues: Record<string, string> = {}
    for (const a of next) {
      nextValues[a.name] = row.attrValues?.[a.name] && a.values.includes(row.attrValues[a.name])
        ? row.attrValues[a.name]
        : (a.values[0] ?? '')
    }
    row.attrValues = nextValues
  }
  attrEditorVisible.value = false
}

/** 笛卡尔积生成变体行 */
function cartesian(attrs: SpuSelectedAttr[]): Record<string, string>[] {
  if (!attrs.length) return []
  return attrs.reduce<Record<string, string>[]>(
    (acc, attr) => {
      const next: Record<string, string>[] = []
      for (const base of acc.length ? acc : [{}]) {
        for (const v of attr.values) next.push({ ...base, [attr.name]: v })
      }
      return next
    },
    [],
  )
}

async function regenerateSkus() {
  if (!form.selectedAttrs.length) {
    ElMessage.warning('请先编辑并选择属性')
    return
  }
  if (form.skuRows.length) {
    const ok = await ElMessageBox.confirm('重新生成将覆盖当前包含产品列表，是否继续？', '重新生成产品', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }).catch(() => false)
    if (!ok) return
  }
  const combos = cartesian(form.selectedAttrs)
  form.skuRows = combos.map((attrValues, idx) => {
    const suffix = idx + 1
    const row: SpuSkuRow = {
      image: '',
      sku: form.spu ? `${form.spu}-${suffix}` : `SKU-${suffix}`,
      nameCn: form.applySpuInfoToSku && form.nameCn ? `${form.nameCn}-${suffix}` : `${form.nameCn || '新品'}-${suffix}`,
      attrValues: { ...attrValues },
    }
    if (form.applySpuInfoToSku && form.image) row.image = form.image
    return row
  })
  ElMessage.success(`已生成 ${form.skuRows.length} 个产品`)
}

function linkExistingSku() {
  ElMessage.info('关联已有产品：原型预留入口，接入后端后支持选择已有 SKU')
}

function addSkuRow() {
  form.skuRows.push(emptySkuRow())
}

function batchRemoveSkus() {
  const set = new Set(selectedSkuRows.value)
  form.skuRows = form.skuRows.filter((r: SpuSkuRow) => !set.has(r))
  selectedSkuRows.value = []
}

function addCertification() {
  form.certifications.push(emptyCertification())
}

function onImagePick(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    form.image = reader.result as string
  }
  reader.readAsDataURL(file)
  ;(event.target as HTMLInputElement).value = ''
}

function onSkuImagePick(row: SpuSkuRow, event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    row.image = reader.result as string
  }
  reader.readAsDataURL(file)
  ;(event.target as HTMLInputElement).value = ''
}

function onFilePick(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  form.attachment = file.name
  ;(event.target as HTMLInputElement).value = ''
}

function onCertFilePick(row: Certification, event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  row.attachment = file.name
  ;(event.target as HTMLInputElement).value = ''
}

async function submit() {
  const valid = await formRef.value
    ?.validate()
    .catch((fields: Record<string, unknown>) => {
      const firstField = Object.keys(fields ?? {})[0]
      if (firstField && fieldTabMap[firstField]) activeTab.value = fieldTabMap[firstField]
      return false
    })
  if (!valid) return

  // 校验包含产品必填
  for (const row of form.skuRows as SpuSkuRow[]) {
    if (!row.sku || !row.nameCn) {
      activeTab.value = 'style'
      ElMessage.warning('包含产品中 SKU 与品名均为必填')
      return
    }
    for (const attr of form.selectedAttrs as SpuSelectedAttr[]) {
      if (!row.attrValues?.[attr.name]) {
        activeTab.value = 'style'
        ElMessage.warning(`包含产品「${row.sku || row.nameCn}」缺少属性「${attr.name}」`)
        return
      }
    }
  }

  const payload = JSON.parse(JSON.stringify(form))
  payload.shops = (payload.shopList as string[]).join(', ')
  delete payload.shopList
  payload.certifications = (payload.certifications as Certification[]).filter(
    (c) => c.certType || c.certNo || c.certOrg,
  )
  emit('submit', payload)
}
</script>

<style scoped>
.spu-section-title {
  @apply text-sm font-semibold text-gray-800 mb-4 mt-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
.spu-tabs :deep(.el-tabs__content) {
  padding-top: 16px;
  padding-bottom: 16px;
}
.suffix-input-wrap {
  @apply flex w-full items-stretch;
}
.suffix-input-wrap :deep(.el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.suffix-tag {
  @apply inline-flex items-center px-2.5 text-xs text-gray-500 bg-gray-50 border border-l-0 border-[var(--el-border-color)] rounded-r-md whitespace-nowrap;
}
:deep(.number-unit-input .el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
:deep(.number-unit-select .el-select__wrapper) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  margin-left: -1px;
}
.size-input-wrap :deep(.size-cell .el-input__wrapper) {
  border-radius: 0;
  margin-left: -1px;
}
.size-input-wrap :deep(.size-cell:first-child .el-input__wrapper) {
  border-top-left-radius: var(--el-border-radius-base);
  border-bottom-left-radius: var(--el-border-radius-base);
  margin-left: 0;
}
</style>
