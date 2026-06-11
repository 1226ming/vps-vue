<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import type { TrafficPoint } from '@/types'

const props = defineProps<{ data: TrafficPoint[]; height?: number }>()
const el = ref<HTMLDivElement>()
let chart: echarts.ECharts | null = null
const resizeChart = () => chart?.resize()

function render() {
  if (!el.value) return
  chart ||= echarts.init(el.value)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { top: 0, data: ['入站', '出站', '总流量'] },
    grid: { top: 44, right: 20, bottom: 28, left: 42 },
    xAxis: { type: 'category', data: props.data.map((item) => item.date) },
    yAxis: { type: 'value', axisLabel: { formatter: '{value} GB' } },
    series: [
      { name: '入站', type: 'line', smooth: true, data: props.data.map((item) => item.inbound), color: '#2f9e8f' },
      { name: '出站', type: 'line', smooth: true, data: props.data.map((item) => item.outbound), color: '#3b82f6' },
      { name: '总流量', type: 'bar', data: props.data.map((item) => item.inbound + item.outbound), color: '#f59e0b' }
    ]
  })
}

onMounted(() => {
  render()
  window.addEventListener('resize', resizeChart)
})
watch(() => props.data, render, { deep: true })
onBeforeUnmount(() => {
  window.removeEventListener('resize', resizeChart)
  chart?.dispose()
})
</script>

<template>
  <div ref="el" class="chart" :style="{ height: `${height || 320}px` }" />
</template>
