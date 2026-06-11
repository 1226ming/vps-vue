<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { getAdminInstances, normalizeList } from '@/api/resources'
import StatusTag from '@/components/StatusTag.vue'
import type { VpsInstance } from '@/types'

const loading = ref(false)
const instances = ref<VpsInstance[]>([])

async function fetchInstances() {
  loading.value = true
  try {
    instances.value = normalizeList(await getAdminInstances())
  } catch (error) {
    instances.value = []
    ElMessage.error('实例数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchInstances)
</script>

<template>
  <section class="panel">
    <div class="panel-head">
      <h2>实例管理</h2>
      <el-button type="primary">分配实例</el-button>
    </div>
    <el-table v-loading="loading" :data="instances" empty-text="暂无实例数据">
      <el-table-column prop="id" label="ID" width="110" />
      <el-table-column prop="name" label="名称" min-width="150" />
      <el-table-column prop="ip" label="IP" />
      <el-table-column prop="node" label="节点" />
      <el-table-column label="状态">
        <template #default="{ row }"><StatusTag :status="row.status" /></template>
      </el-table-column>
      <el-table-column label="CPU">
        <template #default="{ row }">{{ row.cpu }}%</template>
      </el-table-column>
      <el-table-column label="操作" width="180">
        <template #default>
          <el-button link type="primary">详情</el-button>
          <el-button link>迁移</el-button>
          <el-button link type="danger">停用</el-button>
        </template>
      </el-table-column>
    </el-table>
  </section>
</template>
