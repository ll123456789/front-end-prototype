<template>
  <FormDialog
    :model-value="modelValue"
    :title="editingId ? '编辑属性' : '添加属性'"
    :width="620"
    submit-text="确定"
    :submitting="submitting"
    @update:model-value="emit('update:modelValue', $event)"
    @submit="handleSubmit"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="70px" label-position="left">
      <el-form-item label="属性" prop="name">
        <el-input v-model="form.name" placeholder="请输入属性（如颜色、尺码）" class="!w-72" />
      </el-form-item>
      <el-form-item label="状态">
        <el-switch v-model="form.enabled" active-text="启用" inactive-text="停用" inline-prompt />
      </el-form-item>
    </el-form>

    <h4 class="attr-section-title">属性值</h4>
    <div class="border border-gray-200 rounded-md px-4 py-3">
      <div class="flex items-center gap-3 mb-2 text-sm font-medium text-gray-700">
        <span class="flex-1">属性值名称</span>
        <span class="flex-1">属性值简码</span>
        <span class="w-16">操作</span>
      </div>
      <div v-for="(row, index) in valueRows" :key="index" class="flex items-center gap-3 mb-2.5">
        <el-input v-model="row.name" placeholder="请输入属性值名称（如白色、红色）" class="flex-1" />
        <el-input v-model="row.code" placeholder="请输入属性值简码（如white、red）" class="flex-1" />
        <span class="w-16 flex items-center gap-1.5 text-gray-400">
          <el-icon
            v-if="index === valueRows.length - 1"
            :size="18"
            class="cursor-pointer hover:text-blue-500"
            @click="addRow"
          >
            <CirclePlus />
          </el-icon>
          <el-icon
            :size="18"
            class="cursor-pointer hover:text-red-500"
            :class="{ 'opacity-40 !cursor-not-allowed hover:!text-gray-400': valueRows.length <= 1 }"
            @click="removeRow(index)"
          >
            <Remove />
          </el-icon>
        </span>
      </div>
    </div>

    <!-- 编辑页：系统生成字段只读展示 -->
    <div v-if="editingId && initial" class="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-xs text-gray-400">
      <span>创建时间：{{ formatDateTime(initial.createdAt) }}</span>
      <span>最近更新时间：{{ formatDateTime(initial.updatedAt) }}</span>
      <span>更新人：{{ initial.updatedBy ?? '-' }}</span>
    </div>
  </FormDialog>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage } from 'element-plus'
import { CirclePlus, Remove } from '@element-plus/icons-vue'
import FormDialog from '@/components/FormDialog.vue'
import type { Attribute } from '@/types'
import { formatDateTime } from '@/utils/format'

interface ValueRow {
  name: string
  code: string
}

const props = defineProps<{
  modelValue: boolean
  editingId: number | null
  initial: Attribute | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit', payload: { name: string; values: string; status: 'enabled' | 'disabled' }): void
}>()

const formRef = ref<FormInstance>()
const form = reactive({ name: '', enabled: true })
const valueRows = ref<ValueRow[]>([])

const rules: FormRules = {
  name: [{ required: true, message: '请输入属性', trigger: 'blur' }],
}

/** 存储格式「名称-简码; 名称-简码」→ 行数据；名称本身可含 -（如 Type-C），按最后一个 - 拆分 */
function parseValues(values: string): ValueRow[] {
  return values
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => {
      const idx = s.lastIndexOf('-')
      return idx > 0 ? { name: s.slice(0, idx), code: s.slice(idx + 1) } : { name: s, code: '' }
    })
}

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    form.name = props.initial?.name ?? ''
    form.enabled = props.initial ? props.initial.status === 'enabled' : true
    valueRows.value = props.initial?.values
      ? parseValues(props.initial.values)
      : [
          { name: '', code: '' },
          { name: '', code: '' },
        ]
    formRef.value?.clearValidate()
  },
)

function addRow() {
  valueRows.value.push({ name: '', code: '' })
}

function removeRow(index: number) {
  if (valueRows.value.length <= 1) return
  valueRows.value.splice(index, 1)
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  const filled = valueRows.value.filter((r) => r.name.trim() || r.code.trim())
  if (!filled.length) {
    ElMessage.warning('请至少填写一组属性值')
    return
  }
  if (filled.some((r) => !r.name.trim() || !r.code.trim())) {
    ElMessage.warning('属性值名称与属性值简码均为必填，请补全后提交')
    return
  }
  emit('submit', {
    name: form.name.trim(),
    values: filled.map((r) => `${r.name.trim()}-${r.code.trim()}`).join('; '),
    status: form.enabled ? 'enabled' : 'disabled',
  })
}
</script>

<style scoped>
.attr-section-title {
  @apply text-sm font-semibold text-gray-800 mb-3 mt-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
</style>
