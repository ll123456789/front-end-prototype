<template>
  <el-dialog
    :model-value="modelValue"
    :title="title"
    width="420"
    :close-on-click-modal="false"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="flex gap-3">
      <el-icon :size="22" class="shrink-0 mt-0.5" :class="iconClass">
        <WarningFilled />
      </el-icon>
      <p class="text-sm text-gray-600 leading-relaxed">{{ message }}</p>
    </div>
    <template #footer>
      <div class="flex justify-end gap-2">
        <el-button @click="$emit('update:modelValue', false)">取消</el-button>
        <el-button :type="danger ? 'danger' : 'primary'" :loading="submitting" @click="$emit('confirm')">
          {{ confirmText }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { WarningFilled } from '@element-plus/icons-vue'

const props = withDefaults(
  defineProps<{
    modelValue: boolean
    title?: string
    message: string
    danger?: boolean
    confirmText?: string
    submitting?: boolean
  }>(),
  {
    title: '操作确认',
    danger: false,
    confirmText: '确定',
    submitting: false,
  },
)

const iconClass = computed(() => (props.danger ? 'text-red-500' : 'text-amber-500'))

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm'): void
}>()
</script>
