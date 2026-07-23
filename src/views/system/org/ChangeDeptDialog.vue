<template>
  <FormDialog
    v-model="visible"
    title="变更部门"
    :width="480"
    submit-text="确定"
    :submitting="submitting"
    @submit="handleSubmit"
  >
    <p class="text-sm text-gray-500 mb-4">
      已选 {{ userIds.length }} 名用户，请选择目标部门
    </p>
    <el-form label-width="80px">
      <el-form-item label="目标部门" required>
        <el-select v-model="targetDeptId" placeholder="请选择" filterable class="w-full">
          <el-option v-for="opt in deptOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
        </el-select>
      </el-form-item>
    </el-form>
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import FormDialog from '@/components/FormDialog.vue'
import { orgApi } from '@/mock'
import { departments } from '@/mock/data'
import { deptSelectOptions } from '@/utils/dept'

const props = defineProps<{
  modelValue: boolean
  userIds: number[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const visible = ref(false)
const submitting = ref(false)
const targetDeptId = ref<number | null>(null)
const deptOptions = computed(() => deptSelectOptions(departments))

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) targetDeptId.value = null
  },
)

watch(visible, (val) => emit('update:modelValue', val))

async function handleSubmit() {
  if (!targetDeptId.value) {
    ElMessage.warning('请选择目标部门')
    return
  }
  submitting.value = true
  try {
    await orgApi.changeDept(props.userIds, targetDeptId.value)
    ElMessage.success('部门变更成功')
    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>
