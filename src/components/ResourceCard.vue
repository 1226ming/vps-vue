<script setup lang="ts">
import type { Component } from 'vue'

defineProps<{
  title: string
  value: string | number
  subtitle: string
  tone?: 'green' | 'blue' | 'amber' | 'red'
  icon: Component
}>()
</script>

<template>
  <section class="metric-card" :class="tone || 'blue'">
    <div class="metric-icon">
      <el-icon><component :is="icon" /></el-icon>
    </div>
    <div>
      <p>{{ title }}</p>
      <strong>{{ value }}</strong>
      <span>{{ subtitle }}</span>
    </div>
  </section>
</template>
