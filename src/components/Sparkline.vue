<template>
  <!--
    极简折线 + 渐变面积图：用于表格行内的"趋势分析"列
    - 纯 SVG、无依赖
    - width / height 控制容器大小，内部 viewBox 自适应
  -->
  <svg
    :width="width"
    :height="height"
    :viewBox="`0 0 ${width} ${height}`"
    class="block"
    preserveAspectRatio="none"
  >
    <defs>
      <linearGradient :id="gradId" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" :stop-color="strokeColor" stop-opacity="0.28" />
        <stop offset="100%" :stop-color="strokeColor" stop-opacity="0" />
      </linearGradient>
    </defs>
    <!-- 面积 -->
    <path :d="areaPath" :fill="`url(#${gradId})`" />
    <!-- 折线 -->
    <path
      :d="linePath"
      fill="none"
      :stroke="strokeColor"
      stroke-width="1.5"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
    <!-- 最后一个点高亮 -->
    <circle
      v-if="lastPoint"
      :cx="lastPoint.x"
      :cy="lastPoint.y"
      r="2.4"
      :fill="strokeColor"
    />
  </svg>
</template>

<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    points: number[]
    width?: number
    height?: number
    strokeColor?: string
    /** 唯一 id，避免多实例时 linearGradient 冲突 */
    uid: string
  }>(),
  { width: 160, height: 44, strokeColor: '#3b82f6' },
)

const gradId = computed(() => `sparkline-grad-${props.uid}`)

interface Pt { x: number; y: number }

const padded = computed(() => {
  const padX = 2
  const padY = 4
  return {
    minX: padX,
    maxX: props.width - padX,
    minY: padY,
    maxY: props.height - padY,
  }
})

const points = computed<Pt[]>(() => {
  if (!props.points.length) return []
  const { minX, maxX, minY, maxY } = padded.value
  const lo = Math.min(...props.points)
  const hi = Math.max(...props.points)
  const range = hi - lo || 1
  const step = props.points.length === 1 ? 0 : (maxX - minX) / (props.points.length - 1)
  return props.points.map((v, i) => ({
    x: minX + step * i,
    y: maxY - ((v - lo) / range) * (maxY - minY),
  }))
})

const linePath = computed(() => {
  if (!points.value.length) return ''
  return points.value
    .map((p, i) => (i === 0 ? `M${p.x.toFixed(2)} ${p.y.toFixed(2)}` : `L${p.x.toFixed(2)} ${p.y.toFixed(2)}`))
    .join(' ')
})

const areaPath = computed(() => {
  if (!points.value.length) return ''
  const first = points.value[0]
  const last = points.value[points.value.length - 1]
  const { maxY } = padded.value
  const top = points.value
    .map((p, i) => (i === 0 ? `M${p.x.toFixed(2)} ${p.y.toFixed(2)}` : `L${p.x.toFixed(2)} ${p.y.toFixed(2)}`))
    .join(' ')
  return `${top} L${last.x.toFixed(2)} ${maxY} L${first.x.toFixed(2)} ${maxY} Z`
})

const lastPoint = computed(() => points.value[points.value.length - 1] ?? null)
</script>
