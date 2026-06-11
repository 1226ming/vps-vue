<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Box, CircleCheck, Timer, TrendCharts } from '@element-plus/icons-vue'
import { getInstanceTraffic, getInstances, getOrders, normalizeList } from '@/api/resources'
import ResourceCard from '@/components/ResourceCard.vue'
import TrafficChart from '@/components/TrafficChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import { formatCurrency, formatGb } from '@/utils/format'
import type { Order, TrafficPoint, VpsInstance } from '@/types'

const loading = ref(false)
const instances = ref<VpsInstance[]>([])
const orders = ref<Order[]>([])
const traffic = ref<TrafficPoint[]>([])
const running = computed(() => instances.value.filter((item) => item.status === 'running').length)
const used = computed(() => instances.value.reduce((sum, item) => sum + Number(item.trafficUsed || 0), 0))

async function fetchDashboard() {
  loading.value = true
  try {
    const [instanceResponse, orderResponse] = await Promise.all([getInstances(), getOrders()])
    instances.value = normalizeList(instanceResponse)
    orders.value = normalizeList(orderResponse)
    const firstInstance = instances.value[0]
    traffic.value = firstInstance?.id ? normalizeList(await getInstanceTraffic(String(firstInstance.id))) : []
  } catch (error) {
    instances.value = []
    orders.value = []
    traffic.value = []
    ElMessage.error('首页数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchDashboard)
</script>

<template>
  <div v-loading="loading" class="page-stack">
    <section class="metric-grid">
      <ResourceCard title="VPS 数量" :value="instances.length" subtitle="全部实例" :icon="Box" />
      <ResourceCard title="运行中" :value="running" subtitle="实时状态" tone="green" :icon="CircleCheck" />
      <ResourceCard title="已用流量" :value="formatGb(used)" subtitle="本月合计" tone="amber" :icon="TrendCharts" />
      <ResourceCard title="最近到期" value="-" subtitle="等待后端数据" tone="red" :icon="Timer" />
    </section>
    <section class="content-grid two">
      <div class="panel">
        <div class="panel-head">
          <h2>流量趋势</h2>
        </div>
        <TrafficChart :data="traffic" />
      </div>
      <div class="panel">
        <div class="panel-head">
          <h2>最近订单</h2>
        </div>
        <el-table :data="orders" height="320" empty-text="暂无订单数据">
          <el-table-column prop="id" label="订单号" min-width="150" />
          <el-table-column prop="plan" label="套餐" width="90" />
          <el-table-column label="金额" width="100">
            <template #default="{ row }">{{ formatCurrency(row.amount) }}</template>
          </el-table-column>
          <el-table-column label="状态" width="92">
            <template #default="{ row }"><StatusTag :status="row.status" /></template>
          </el-table-column>
        </el-table>
      </div>
    </section>
  </div>
</template>
