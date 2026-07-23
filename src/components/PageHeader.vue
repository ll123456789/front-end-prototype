<template>
  <div v-if="$slots.actions" class="flex items-center justify-end gap-2 mb-4">
    <slot name="actions" />
  </div>
</template>

<script setup lang="ts">
defineProps<{
  title?: string
  description?: string
}>()
</script>
