<template>
  <FormDialog
    v-model="visible"
    :title="isEdit ? '编辑部门' : '添加部门'"
    :width="520"
    submit-text="确定"
    :submitting="submitting"
    @submit="handleSubmit"
    @closed="resetForm"
  >
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
      <el-form-item label="部门名称" prop="name">
        <template #label><span class="text-red-500 mr-0.5">*</span>部门名称</template>
        <el-input v-model="form.name" placeholder="请输入" />
      </el-form-item>
      <el-form-item label="上级部门">
        <el-select v-model="form.parentId" placeholder="请选择" clearable class="w-full">
          <el-option label="无（顶级）" :value="null" />
          <el-option
            v-for="opt in parentOptions"
            :key="opt.value"
            :label="opt.label"
            :value="opt.value"
            :disabled="isEdit && opt.value === editId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="部门负责人">
        <el-select
          v-model="form.leaders"
          placeholder="请选择"
          multiple
          filterable
          collapse-tags
          collapse-tags-tooltip
          class="w-full"
        >
          <el-option v-for="u in userOptions" :key="u.value" :label="u.label" :value="u.value" />
        </el-select>
      </el-form-item>
    </el-form>
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import FormDialog from '@/components/FormDialog.vue'
import { orgApi } from '@/mock'
import { departments, users } from '@/mock/data'
import type { Department } from '@/types'
import { deptSelectOptions } from '@/utils/dept'

const props = defineProps<{
  modelValue: boolean
  editRow?: Department | null
  defaultParentId?: number | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'success'): void
}>()

const visible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const form = reactive({
  name: '',
  parentId: null as number | null,
  leaders: [] as string[],
})

const isEdit = computed(() => !!props.editRow)
const editId = computed(() => props.editRow?.id)
const parentOptions = computed(() => deptSelectOptions(departments))
const userOptions = users.map((u) => ({ label: u.realName, value: u.realName }))

const rules: FormRules = {
  name: [{ required: true, message: '请输入部门名称', trigger: 'blur' }],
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
    form.parentId = props.editRow.parentId
    form.leaders = props.editRow.leader
      ? props.editRow.leader.split(/[,，]/).map((s) => s.trim()).filter(Boolean)
      : []
  } else {
    form.name = ''
    form.parentId = props.defaultParentId ?? null
    form.leaders = []
  }
}

async function handleSubmit() {
  await formRef.value?.validate()
  submitting.value = true
  try {
    const leader = form.leaders.join(', ')
    if (isEdit.value && props.editRow) {
      await orgApi.updateDept(props.editRow.id, {
        name: form.name,
        parentId: form.parentId,
        leader,
      })
      ElMessage.success('部门已更新')
    } else {
      await orgApi.createDept({
        name: form.name,
        parentId: form.parentId,
        leader,
      })
      ElMessage.success('部门已添加')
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
