<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import { Check, ShoppingCart } from '@element-plus/icons-vue'
import { getPlans, normalizeList } from '@/api/resources'
import { formatCurrency } from '@/utils/format'
import type { Plan } from '@/types'

const loading = ref(false)
const plans = ref<Plan[]>([])

async function fetchPlans() {
  loading.value = true
  try {
    plans.value = normalizeList(await getPlans())
  } catch (error) {
    plans.value = []
    ElMessage.error('套餐数据加载失败')
  } finally {
    loading.value = false
  }
}

onMounted(fetchPlans)
</script>

<template>
  <section v-loading="loading" class="plan-grid empty-aware">
    <article v-for="plan in plans" :key="plan.id" class="plan-card" :class="{ featured: plan.featured }">
      <div class="plan-title">
        <h2>{{ plan.name }}</h2>
        <el-tag v-if="plan.featured" type="warning">推荐</el-tag>
      </div>
      <p class="price">{{ formatCurrency(plan.price) }}<span>/月</span></p>
      <ul>
        <li><el-icon><Check /></el-icon>{{ plan.cpu }}</li>
        <li><el-icon><Check /></el-icon>{{ plan.memory }}</li>
        <li><el-icon><Check /></el-icon>{{ plan.disk }}</li>
        <li><el-icon><Check /></el-icon>{{ plan.traffic }} 月流量</li>
      </ul>
      <el-button type="primary" :icon="ShoppingCart">购买套餐</el-button>
    </article>
    <el-empty v-if="!loading && plans.length === 0" description="暂无套餐数据" />
  </section>
</template>
