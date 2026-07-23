<template>
  <span
    class="inline-flex items-center gap-1 px-1.5 py-px rounded text-xs font-normal"
    :class="classes"
  >
    <span class="w-1.5 h-1.5 rounded-full" :class="dotClass" />
    {{ label }}
  </span>
</template>

<script setup lang="ts">
import { computed } from 'vue'

type BadgeType = 'success' | 'danger' | 'warning' | 'info' | 'primary'

const props = defineProps<{
  /** 直接传 enabled/disabled，或自定义 type + label */
  status?: string
  type?: BadgeType
  label?: string
}>()

const preset = computed<{ type: BadgeType; label: string }>(() => {
  if (props.type && props.label) return { type: props.type, label: props.label }
  switch (props.status) {
    case 'enabled':
      return { type: 'success', label: '启用' }
    case 'disabled':
      return { type: 'info', label: '禁用' }
    case '已授权':
      return { type: 'success', label: '已授权' }
    case '授权过期':
      return { type: 'warning', label: '授权过期' }
    case '未授权':
      return { type: 'info', label: '未授权' }
    case '合作中':
      return { type: 'success', label: '合作中' }
    case '暂停合作':
      return { type: 'warning', label: '暂停合作' }
    default:
      return { type: 'info', label: props.label ?? props.status ?? '-' }
  }
})

const label = computed(() => props.label ?? preset.value.label)

const styleMap: Record<BadgeType, { badge: string; dot: string }> = {
  success: { badge: 'bg-emerald-50 text-emerald-700', dot: 'bg-emerald-500' },
  danger: { badge: 'bg-red-50 text-red-600', dot: 'bg-red-500' },
  warning: { badge: 'bg-amber-50 text-amber-700', dot: 'bg-amber-500' },
  info: { badge: 'bg-gray-100 text-gray-500', dot: 'bg-gray-400' },
  primary: { badge: 'bg-blue-50 text-blue-600', dot: 'bg-blue-500' },
}

const classes = computed(() => styleMap[preset.value.type].badge)
const dotClass = computed(() => styleMap[preset.value.type].dot)
</script>
