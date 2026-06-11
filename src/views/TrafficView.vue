<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { getInstanceTraffic, normalizeList } from '@/api/resources'
import TrafficChart from '@/components/TrafficChart.vue'
import type { TrafficPoint } from '@/types'

const route = useRoute()
const loading = ref(false)
const traffic = ref<TrafficPoint[]>([])

async function fetchTraffic() {
  loading.value = true
  try {
    traffic.value = normalizeList(await getInstanceTraffic(String(route.params.id)))
  } catch (error) {
    traffic.value = []
    ElMessage.error('流量数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchTraffic)
</script>

<template>
  <div class="page-stack">
    <section class="panel toolbar-panel">
      <el-date-picker type="daterange" start-placeholder="开始日期" end-placeholder="结束日期" />
      <el-button type="primary" :loading="loading" @click="fetchTraffic">查询</el-button>
    </section>
    <section class="panel">
      <div class="panel-head"><h2>流量趋势</h2></div>
      <TrafficChart :data="traffic" />
    </section>
    <section class="panel">
      <div class="panel-head"><h2>流量明细</h2></div>
      <el-table v-loading="loading" :data="traffic" empty-text="暂无流量数据">
        <el-table-column prop="date" label="日期" />
        <el-table-column prop="inbound" label="入站 GB" />
        <el-table-column prop="outbound" label="出站 GB" />
        <el-table-column label="总流量 GB">
          <template #default="{ row }">{{ row.inbound + row.outbound }}</template>
        </el-table-column>
      </el-table>
    </section>
  </div>
</template>
