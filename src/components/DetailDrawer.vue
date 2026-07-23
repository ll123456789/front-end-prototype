<template>
  <el-drawer
    :model-value="modelValue"
    :title="title"
    :size="size"
    destroy-on-close
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="px-1">
      <slot />
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    modelValue: boolean
    title: string
    size?: number | string
  }>(),
  {
    size: 640,
  },
)

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
}>()
</script>
