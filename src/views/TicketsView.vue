<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getTickets, normalizeList } from '@/api/resources'
import StatusTag from '@/components/StatusTag.vue'
import type { Ticket } from '@/types'

const loading = ref(false)
const tickets = ref<Ticket[]>([])

async function fetchTickets() {
  loading.value = true
  try {
    tickets.value = normalizeList(await getTickets())
  } catch (error) {
    tickets.value = []
    ElMessage.error('工单数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchTickets)
</script>

<template>
  <section class="content-grid two">
    <div class="panel">
      <div class="panel-head">
        <h2>工单列表</h2>
        <el-button type="primary">创建工单</el-button>
      </div>
      <el-table v-loading="loading" :data="tickets" height="430" empty-text="暂无工单数据">
        <el-table-column prop="id" label="编号" width="110" />
        <el-table-column prop="title" label="标题" min-width="180" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }"><StatusTag :status="row.status" /></template>
        </el-table-column>
        <el-table-column prop="priority" label="优先级" width="90" />
      </el-table>
    </div>
    <div class="panel">
      <div class="panel-head">
        <h2>工单详情</h2>
        <el-button type="danger" plain>关闭</el-button>
      </div>
      <el-empty description="请选择工单查看详情" />
      <el-input type="textarea" :rows="4" placeholder="输入回复内容" />
      <el-button type="primary" class="reply-button">发送回复</el-button>
    </div>
  </section>
</template>
