<template>
  <el-dialog
    :model-value="modelValue"
    :title="editingId ? '编辑物流方案' : '添加物流方案'"
    width="960px"
    top="5vh"
    :close-on-click-modal="false"
    destroy-on-close
    @update:model-value="emit('update:modelValue', $event)"
  >
    <div class="max-h-[70vh] overflow-y-auto pr-1">
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="130px"
      label-position="right"
      class="plan-form"
    >
      <h4 class="plan-section-title">基础信息</h4>
      <div class="grid grid-cols-3 gap-x-4">
        <el-form-item label="物流商" prop="provider">
          <el-select v-model="form.provider" placeholder="请选择" filterable clearable class="!w-full">
            <el-option v-for="opt in providerOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="方案名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="方案编码" prop="code">
          <el-input v-model="form.code" placeholder="保存时自动生成" disabled />
        </el-form-item>
        <el-form-item label="运输方式" prop="transportMode">
          <el-select v-model="form.transportMode" placeholder="请选择" filterable clearable class="!w-full">
            <el-option v-for="opt in transportModeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="物流渠道" prop="channel">
          <el-select v-model="form.channel" placeholder="请选择" filterable clearable class="!w-full">
            <el-option v-for="opt in channelOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="cutoffTime">
          <template #label>
            <span class="inline-flex items-center gap-1">
              出运/截止时间
              <el-tooltip content="如：四截六开，表示周四截仓、周六开船" placement="top">
                <el-icon :size="14" class="text-gray-400 cursor-help"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </template>
          <el-input v-model="form.cutoffTime" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="头程承运商" prop="firstCarrier">
          <el-select v-model="form.firstCarrier" placeholder="请选择" filterable clearable class="!w-full">
            <el-option v-for="opt in firstCarrierOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="尾程承运商" prop="lastCarrier">
          <el-select v-model="form.lastCarrier" placeholder="请选择" filterable clearable class="!w-full">
            <el-option v-for="opt in lastCarrierOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </div>

      <h4 class="plan-section-title">业务范围</h4>
      <div class="grid grid-cols-3 gap-x-4">
        <el-form-item label="支持发货地" prop="origins">
          <el-select
            v-model="form.origins"
            placeholder="请选择"
            filterable
            clearable
            multiple
            collapse-tags
            collapse-tags-tooltip
            class="!w-full"
          >
            <el-option v-for="opt in originOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="支持目的国" prop="destinations">
          <el-select
            v-model="form.destinations"
            placeholder="请选择"
            filterable
            clearable
            multiple
            collapse-tags
            collapse-tags-tooltip
            class="!w-full"
          >
            <el-option v-for="opt in destinationOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="可接货物属性" prop="cargoAttrs">
          <el-select
            v-model="form.cargoAttrs"
            placeholder="请选择"
            filterable
            clearable
            multiple
            collapse-tags
            collapse-tags-tooltip
            class="!w-full"
          >
            <el-option v-for="opt in cargoAttrOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否包税" prop="taxInclusive">
          <el-select v-model="form.taxInclusive" placeholder="请选择" clearable class="!w-full">
            <el-option v-for="opt in yesNoOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否接一般贸易" prop="generalTrade">
          <el-select v-model="form.generalTrade" placeholder="请选择" clearable class="!w-full">
            <el-option v-for="opt in yesNoOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
      </div>

      <h4 class="plan-section-title">运费规则</h4>
      <div class="grid grid-cols-3 gap-x-4">
        <el-form-item label="计费方式" prop="billingMethod">
          <el-select v-model="form.billingMethod" placeholder="请选择" clearable class="!w-full">
            <el-option v-for="opt in billingMethodOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="volumeWeightRatio">
          <template #label>
            <span class="inline-flex items-center gap-1">
              体积重量比
              <el-tooltip content="体积重 = 长×宽×高 / 体积重量比" placement="top">
                <el-icon :size="14" class="text-gray-400 cursor-help"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </template>
          <el-input v-model="form.volumeWeightRatio" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="单票最低消费体积" prop="minVolume">
          <div class="suffix-input-wrap">
            <el-input-number
              v-model="form.minVolume"
              :min="0"
              :precision="2"
              :controls="false"
              placeholder="请输入"
              class="!w-full"
            />
            <span class="suffix-tag">CBM</span>
          </div>
        </el-form-item>
        <el-form-item label="计重规则" prop="weightRule">
          <el-select v-model="form.weightRule" placeholder="请选择" clearable class="!w-full">
            <el-option v-for="opt in weightRuleOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
          </el-select>
        </el-form-item>
        <el-form-item prop="volumeParam">
          <template #label>
            <span class="inline-flex items-center gap-1">
              材积参数
              <el-tooltip content="材积重计算分母，常见取值 5000 / 6000 / 8000" placement="top">
                <el-icon :size="14" class="text-gray-400 cursor-help"><QuestionFilled /></el-icon>
              </el-tooltip>
            </span>
          </template>
          <el-input v-model="form.volumeParam" placeholder="请输入" />
        </el-form-item>
        <el-form-item label="单票最小计费重" prop="minWeight">
          <div class="suffix-input-wrap">
            <el-input-number
              v-model="form.minWeight"
              :min="0"
              :precision="1"
              :controls="false"
              placeholder="请输入"
              class="!w-full"
            />
            <span class="suffix-tag">KG</span>
          </div>
        </el-form-item>
      </div>
    </el-form>
    </div>
    <template #footer>
      <div class="flex justify-center gap-3 pb-1">
        <el-button @click="emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { QuestionFilled } from '@element-plus/icons-vue'
import type { LogisticsPlan } from '@/types'
import { logisticsList } from '@/mock/data'
import {
  billingMethodOptions,
  cargoAttrOptions,
  channelOptions,
  destinationOptions,
  firstCarrierOptions,
  lastCarrierOptions,
  originOptions,
  transportModeOptions,
  weightRuleOptions,
  yesNoOptions,
} from './planOptions'

export type LogisticsPlanFormPayload = Omit<
  LogisticsPlan,
  'id' | 'createdAt' | 'updatedAt' | 'updatedBy' | 'status' | 'remark'
> & { status?: LogisticsPlan['status'] }

const props = defineProps<{
  modelValue: boolean
  editingId: number | null
  initial: LogisticsPlan | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit', payload: LogisticsPlanFormPayload): void
}>()

const providerOptions = logisticsList.map((l) => ({ label: l.shortName, value: l.shortName }))

const formRef = ref<FormInstance>()
const form = reactive({
  provider: '',
  name: '',
  code: '',
  transportMode: '',
  channel: '',
  cutoffTime: '',
  firstCarrier: '',
  lastCarrier: '',
  origins: [] as string[],
  destinations: [] as string[],
  cargoAttrs: [] as string[],
  taxInclusive: '',
  generalTrade: '',
  billingMethod: '',
  volumeWeightRatio: '',
  minVolume: null as number | null,
  weightRule: '',
  volumeParam: '',
  minWeight: null as number | null,
})

const rules: FormRules = {
  provider: [{ required: true, message: '请选择物流商', trigger: 'change' }],
  name: [{ required: true, message: '请输入方案名称', trigger: 'blur' }],
  transportMode: [{ required: true, message: '请选择运输方式', trigger: 'change' }],
  cutoffTime: [{ required: true, message: '请输入出运/截止时间', trigger: 'blur' }],
  cargoAttrs: [{ required: true, type: 'array', min: 1, message: '请选择可接货物属性', trigger: 'change' }],
  taxInclusive: [{ required: true, message: '请选择是否包税', trigger: 'change' }],
  billingMethod: [{ required: true, message: '请选择计费方式', trigger: 'change' }],
  volumeWeightRatio: [{ required: true, message: '请输入体积重量比', trigger: 'blur' }],
  weightRule: [{ required: true, message: '请选择计重规则', trigger: 'change' }],
  volumeParam: [{ required: true, message: '请输入材积参数', trigger: 'blur' }],
}

function resetForm() {
  form.provider = props.initial?.provider ?? ''
  form.name = props.initial?.name ?? ''
  form.code = props.initial?.code ?? ''
  form.transportMode = props.initial?.transportMode ?? ''
  form.channel = props.initial?.channel ?? ''
  form.cutoffTime = props.initial?.cutoffTime ?? ''
  form.firstCarrier = props.initial?.firstCarrier ?? ''
  form.lastCarrier = props.initial?.lastCarrier ?? ''
  form.origins = props.initial?.origins ? [...props.initial.origins] : []
  form.destinations = props.initial?.destinations ? [...props.initial.destinations] : []
  form.cargoAttrs = props.initial?.cargoAttrs ? [...props.initial.cargoAttrs] : []
  form.taxInclusive = props.initial?.taxInclusive ?? ''
  form.generalTrade = props.initial?.generalTrade ?? ''
  form.billingMethod = props.initial?.billingMethod ?? ''
  form.volumeWeightRatio = props.initial?.volumeWeightRatio ?? ''
  form.minVolume = props.initial?.minVolume ?? null
  form.weightRule = props.initial?.weightRule ?? ''
  form.volumeParam = props.initial?.volumeParam ?? ''
  form.minWeight = props.initial?.minWeight ?? null
  formRef.value?.clearValidate()
}

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    resetForm()
  },
)

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  emit('submit', {
    provider: form.provider,
    name: form.name.trim(),
    code: form.code.trim(),
    transportMode: form.transportMode,
    channel: form.channel,
    cutoffTime: form.cutoffTime.trim(),
    firstCarrier: form.firstCarrier,
    lastCarrier: form.lastCarrier,
    origins: [...form.origins],
    destinations: [...form.destinations],
    cargoAttrs: [...form.cargoAttrs],
    taxInclusive: form.taxInclusive,
    generalTrade: form.generalTrade,
    billingMethod: form.billingMethod,
    volumeWeightRatio: form.volumeWeightRatio.trim(),
    minVolume: form.minVolume,
    weightRule: form.weightRule,
    volumeParam: form.volumeParam.trim(),
    minWeight: form.minWeight,
  })
}
</script>

<style scoped>
.plan-section-title {
  @apply text-sm font-semibold text-gray-800 mb-4 mt-2 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
.plan-section-title:first-child {
  @apply mt-0;
}
.suffix-input-wrap {
  @apply flex w-full items-stretch;
}
.suffix-input-wrap :deep(.el-input-number) {
  flex: 1;
}
.suffix-input-wrap :deep(.el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
  width: 100%;
}
.suffix-tag {
  @apply inline-flex items-center px-2.5 text-xs text-gray-500 bg-gray-50 border border-l-0 border-[var(--el-border-color)] rounded-r-md whitespace-nowrap;
}
</style>
