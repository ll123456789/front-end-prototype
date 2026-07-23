<template>
  <FormDialog
    :model-value="modelValue"
    :title="editingId ? '编辑物流渠道' : '添加物流渠道'"
    :width="560"
    submit-text="确定"
    :submitting="submitting"
    @update:model-value="emit('update:modelValue', $event)"
    @submit="handleSubmit"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="120px" label-position="left">
      <el-form-item label="物流渠道" prop="name">
        <el-input v-model="form.name" placeholder="请输入" class="!w-80" />
      </el-form-item>
      <el-form-item label="预计整体时效" prop="estimatedDays">
        <el-input-number
          v-model="form.estimatedDays"
          :min="1"
          :max="365"
          controls-position="right"
          placeholder="请输入"
          class="!w-52"
        />
        <span class="ml-2 text-sm text-gray-500">天</span>
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-switch v-model="form.enabled" />
      </el-form-item>
      <el-form-item label="包含物流方案">
        <div
          class="flex items-center gap-2 w-80 px-3 py-1.5 border border-[var(--el-border-color)] rounded cursor-pointer hover:border-blue-400 transition-colors"
          @click="planDialogVisible = true"
        >
          <span class="flex-1 text-sm truncate" :class="planLabel ? 'text-gray-700' : 'text-gray-400'">
            {{ planLabel || '关联方案' }}
          </span>
          <el-icon :size="14" class="text-gray-400 shrink-0"><Search /></el-icon>
        </div>
      </el-form-item>
      <el-form-item label="渠道描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请输入"
          class="!w-80"
        />
      </el-form-item>
    </el-form>

    <PlanTransferDialog
      v-model="planDialogVisible"
      :selected="form.planIds"
      @confirm="form.planIds = $event"
    />
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import FormDialog from '@/components/FormDialog.vue'
import type { LogisticsChannel } from '@/types'
import { logisticsPlans } from '@/mock/data'
import PlanTransferDialog from './PlanTransferDialog.vue'

const props = defineProps<{
  modelValue: boolean
  editingId: number | null
  initial: LogisticsChannel | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (
    e: 'submit',
    payload: {
      name: string
      description: string
      estimatedDays: number
      planIds: number[]
      status: 'enabled' | 'disabled'
    },
  ): void
}>()

const formRef = ref<FormInstance>()
const planDialogVisible = ref(false)
const form = reactive({
  name: '',
  description: '',
  estimatedDays: null as number | null,
  planIds: [] as number[],
  enabled: true,
})

const rules: FormRules = {
  name: [{ required: true, message: '请输入物流渠道', trigger: 'blur' }],
  estimatedDays: [{ required: true, message: '请输入预计整体时效', trigger: 'blur' }],
  description: [{ required: true, message: '请输入渠道描述', trigger: 'blur' }],
}

const planLabel = computed(() => {
  if (!form.planIds.length) return ''
  const names = form.planIds
    .map((id) => logisticsPlans.find((p) => p.id === id)?.name)
    .filter(Boolean)
  return names.join('、')
})

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    form.name = props.initial?.name ?? ''
    form.description = props.initial?.description ?? ''
    form.estimatedDays = props.initial?.estimatedDays ?? null
    form.planIds = props.initial?.planIds ? [...props.initial.planIds] : []
    form.enabled = props.initial ? props.initial.status === 'enabled' : true
    formRef.value?.clearValidate()
  },
)

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid || form.estimatedDays == null) return
  emit('submit', {
    name: form.name.trim(),
    description: form.description.trim(),
    estimatedDays: form.estimatedDays,
    planIds: [...form.planIds],
    status: form.enabled ? 'enabled' : 'disabled',
  })
}
</script>
