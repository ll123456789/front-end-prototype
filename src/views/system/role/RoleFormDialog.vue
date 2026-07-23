<template>
  <FormDialog
    v-model="visible"
    :title="isEdit ? '编辑角色' : '添加角色'"
    :width="520"
    submit-text="确定"
    :submitting="submitting"
    @submit="handleSubmit"
    @closed="resetForm"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-form-item prop="name">
        <template #label><span class="text-red-500 mr-0.5">*</span>角色名称</template>
        <el-input v-model="form.name" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="描述">
        <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入" />
      </el-form-item>
    </el-form>
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import FormDialog from '@/components/FormDialog.vue'
import { roleOrgApi } from '@/mock'
import type { Role } from '@/types'

const props = defineProps<{
  modelValue: boolean
  editRow?: Role | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const visible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({ name: '', description: '' })
const isEdit = computed(() => !!props.editRow)

const rules: FormRules = {
  name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
}

watch(
  () => props.modelValue,
  (val) => {
    visible.value = val
    if (val) initForm()
  },
)
watch(visible, (val) => emit('update:modelValue', val))

function initForm() {
  if (props.editRow) {
    form.name = props.editRow.name
    form.description = props.editRow.description
  } else {
    form.name = ''
    form.description = ''
  }
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitting.value = true
  try {
    if (isEdit.value && props.editRow) {
      await roleOrgApi.updateRole(props.editRow.id, form)
      ElMessage.success('角色已更新')
    } else {
      await roleOrgApi.createRole(form)
      ElMessage.success('角色已添加')
    }
    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}

function resetForm() {
  formRef.value?.resetFields()
}
</script>
