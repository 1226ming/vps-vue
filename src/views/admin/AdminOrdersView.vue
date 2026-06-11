<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getAdminOrders, normalizeList } from '@/api/resources'
import StatusTag from '@/components/StatusTag.vue'
import { formatCurrency } from '@/utils/format'
import type { Order } from '@/types'

const loading = ref(false)
const orders = ref<Order[]>([])

async function fetchOrders() {
  loading.value = true
  try {
    orders.value = normalizeList(await getAdminOrders())
  } catch (error) {
    orders.value = []
    ElMessage.error('订单数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchOrders)
</script>

<template>
  <section class="panel">
    <div class="panel-head">
      <h2>订单管理</h2>
      <el-segmented :options="['全部', '待审核', '已支付', '已取消']" model-value="全部" />
    </div>
    <el-table v-loading="loading" :data="orders" empty-text="暂无订单数据">
      <el-table-column prop="id" label="订单号" min-width="170" />
      <el-table-column prop="plan" label="套餐" />
      <el-table-column label="金额">
        <template #default="{ row }">{{ formatCurrency(row.amount) }}</template>
      </el-table-column>
      <el-table-column label="状态">
        <template #default="{ row }"><StatusTag :status="row.status" /></template>
      </el-table-column>
      <el-table-column prop="createdAt" label="创建时间" min-width="160" />
      <el-table-column label="操作" width="170">
        <template #default>
          <el-button link type="primary">审核</el-button>
          <el-button link>详情</el-button>
        </template>
      </el-table-column>
    </el-table>
  </section>
</template>
