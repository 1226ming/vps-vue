<script setup lang="ts">
defineProps<{ cpu: number; memory: number; disk: number }>()
</script>

<template>
  <div class="monitor-grid">
    <div>
      <el-progress type="dashboard" :percentage="cpu" :color="'#2f9e8f'" />
      <span>CPU</span>
    </div>
    <div>
      <el-progress type="dashboard" :percentage="memory" :color="'#3b82f6'" />
      <span>内存</span>
    </div>
    <div>
      <el-progress type="dashboard" :percentage="disk" :color="'#f59e0b'" />
      <span>磁盘</span>
    </div>
  </div>
</template>
