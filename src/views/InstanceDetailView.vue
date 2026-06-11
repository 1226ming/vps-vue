<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { RefreshRight, SwitchButton, VideoPlay } from '@element-plus/icons-vue'
import { getInstance, getInstanceTraffic, normalizeList } from '@/api/resources'
import MonitorChart from '@/components/MonitorChart.vue'
import StatusTag from '@/components/StatusTag.vue'
import TrafficChart from '@/components/TrafficChart.vue'
import { formatGb } from '@/utils/format'
import type { TrafficPoint, VpsInstance } from '@/types'

const route = useRoute()
const loading = ref(false)
const instance = ref<VpsInstance | null>(null)
const traffic = ref<TrafficPoint[]>([])

async function fetchDetail() {
  loading.value = true
  try {
    const id = String(route.params.id)
    const [instanceResponse, trafficResponse] = await Promise.all([getInstance(id), getInstanceTraffic(id)])
    instance.value = instanceResponse
    traffic.value = normalizeList(trafficResponse)
  } catch (error) {
    instance.value = null
    traffic.value = []
    ElMessage.error('VPS 详情加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchDetail)
</script>

<template>
  <div v-loading="loading" class="page-stack">
    <el-empty v-if="!loading && !instance" description="暂无 VPS 详情数据" />
    <section v-if="instance" class="panel detail-head">
      <div>
        <h2>{{ instance.name }}</h2>
        <p>{{ instance.ip }} · {{ instance.os }} · {{ instance.node }}</p>
      </div>
      <StatusTag :status="instance.status" />
      <div class="action-row">
        <el-button :icon="VideoPlay" type="success">开机</el-button>
        <el-button :icon="SwitchButton">关机</el-button>
        <el-button :icon="RefreshRight">重启</el-button>
      </div>
    </section>
    <section v-if="instance" class="content-grid two">
      <div class="panel">
        <div class="panel-head"><h2>资源监控</h2></div>
        <MonitorChart :cpu="instance.cpu" :memory="instance.memory" :disk="instance.disk" />
      </div>
      <div class="panel">
        <div class="panel-head"><h2>实例信息</h2></div>
        <dl class="info-list">
          <dt>到期时间</dt><dd>{{ instance.expiresAt }}</dd>
          <dt>已用流量</dt><dd>{{ formatGb(instance.trafficUsed) }} / {{ formatGb(instance.trafficLimit) }}</dd>
          <dt>节点</dt><dd>{{ instance.node }}</dd>
        </dl>
      </div>
    </section>
    <section v-if="instance" class="panel">
      <div class="panel-head"><h2>近 7 天流量</h2></div>
      <TrafficChart :data="traffic" />
    </section>
  </div>
</template>
