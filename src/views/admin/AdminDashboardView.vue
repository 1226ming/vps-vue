<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Coin, DataLine, Monitor, User } from '@element-plus/icons-vue'
import { getAdminOrders, normalizeList } from '@/api/resources'
import { getServers } from '@/api/servers'
import ResourceCard from '@/components/ResourceCard.vue'
import TrafficChart from '@/components/TrafficChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import { formatCurrency } from '@/utils/format'
import type { Order, ServerRecord, TrafficPoint } from '@/types'

const loading = ref(false)
const orders = ref<Order[]>([])
const servers = ref<ServerRecord[]>([])
const traffic = ref<TrafficPoint[]>([])
const unavailableServers = computed(() => servers.value.filter((item) => item.status === 'UNAVAILABLE').length)

async function fetchAdminDashboard() {
  loading.value = true
  try {
    const [orderResponse, serverResponse] = await Promise.all([getAdminOrders(), getServers()])
    orders.value = normalizeList(orderResponse)
    servers.value = normalizeList(serverResponse)
    traffic.value = []
  } catch (error) {
    orders.value = []
    servers.value = []
    traffic.value = []
    ElMessage.error('管理首页数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchAdminDashboard)
</script>

<template>
  <div v-loading="loading" class="page-stack">
    <section class="metric-grid">
      <ResourceCard title="用户数" value="-" subtitle="等待后端统计接口" :icon="User" />
      <ResourceCard title="订单数" :value="orders.length" subtitle="今日新增" tone="green" :icon="DataLine" />
      <ResourceCard title="收入" :value="formatCurrency(0)" subtitle="等待后端统计接口" tone="amber" :icon="Coin" />
      <ResourceCard title="节点异常" :value="unavailableServers" subtitle="需要处理" tone="red" :icon="Monitor" />
    </section>
    <section class="content-grid two">
      <div class="panel">
        <div class="panel-head"><h2>全站流量</h2></div>
        <TrafficChart :data="traffic" />
      </div>
      <div class="panel">
        <div class="panel-head"><h2>节点状态</h2></div>
        <el-table :data="servers" height="320" empty-text="暂无服务器数据">
          <el-table-column prop="name" label="节点" />
          <el-table-column prop="region" label="区域" />
          <el-table-column label="状态">
            <template #default="{ row }"><StatusTag :status="row.status" /></template>
          </el-table-column>
          <el-table-column prop="host" label="Host" />
        </el-table>
      </div>
    </section>
  </div>
</template>
