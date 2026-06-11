<script setup lang="ts">
const props = defineProps<{ status: string }>()

const map: Record<string, { label: string; type: 'success' | 'warning' | 'danger' | 'info' }> = {
  running: { label: '运行中', type: 'success' },
  stopped: { label: '已关机', type: 'info' },
  error: { label: '异常', type: 'danger' },
  正常: { label: '正常', type: 'success' },
  异常: { label: '异常', type: 'danger' },
  AVAILABLE: { label: '可用', type: 'success' },
  UNAVAILABLE: { label: '不可用', type: 'danger' },
  MAINTENANCE: { label: '维护中', type: 'warning' }
}
</script>

<template>
  <el-tag :type="map[props.status]?.type || 'warning'" effect="light">
    {{ map[props.status]?.label || props.status }}
  </el-tag>
</template>
