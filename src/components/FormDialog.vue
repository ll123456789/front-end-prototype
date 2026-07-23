<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    :width="width"
    :close-on-click-modal="false"
    destroy-on-close
    @update:model-value="$emit('update:modelValue', $event)"
    @closed="$emit('closed')"
  >
    <div class="max-h-[65vh] overflow-y-auto pr-1">
      <slot />
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="$emit('update:modelValue', false)">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="$emit('submit')">
          {{ submitText }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    width?: number | string
    submitting?: boolean
    submitText?: string
  }>(),
  {
    width: 640,
    submitting: false,
    submitText: '保存',
  },
)

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit'): void
  (e: 'closed'): void
}>()
</script>
