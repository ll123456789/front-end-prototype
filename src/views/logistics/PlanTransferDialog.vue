<template>
  <FormDialog
    :model-value="modelValue"
    title="关联方案"
    :width="720"
    submit-text="确定"
    @update:model-value="emit('update:modelValue', $event)"
    @submit="handleConfirm"
  >
    <el-transfer
      v-model="selectedIds"
      :data="transferData"
      :titles="['请选择你要添加的方案', `已选方案 (${selectedIds.length})`]"
      filterable
      filter-placeholder="搜索方案名称"
      :props="{ key: 'id', label: 'name' }"
      class="plan-transfer"
    />
  </FormDialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import FormDialog from '@/components/FormDialog.vue'
import { logisticsPlans } from '@/mock/data'

const props = defineProps<{
  modelValue: boolean
  selected: number[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'confirm', planIds: number[]): void
}>()

const selectedIds = ref<number[]>([])

const transferData = computed(() =>
  logisticsPlans.map((p) => ({
    id: p.id,
    name: `${p.name}（${p.provider} · ${p.transportMode}）`,
  })),
)

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    selectedIds.value = [...props.selected]
  },
)

function handleConfirm() {
  emit('confirm', [...selectedIds.value])
  emit('update:modelValue', false)
}
</script>

<style scoped>
.plan-transfer :deep(.el-transfer-panel) {
  width: 280px;
}
</style>
