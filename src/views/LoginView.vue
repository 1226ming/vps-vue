<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Lock, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const loading = ref(false)
const form = ref({ account: '', password: '' })

async function submit() {
  loading.value = true
  try {
    await userStore.login(form.value.account, form.value.password)
    router.push('/dashboard')
  } catch (error) {
    ElMessage.error('登录失败，请检查用户名或密码')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-panel">
      <div class="auth-copy">
        <span>VPS 管理平台</span>
        <h1>登录控制台</h1>
        <p>统一管理实例、订单、流量、工单与平台资源。</p>
      </div>
      <el-form class="auth-form" :model="form" label-position="top" @submit.prevent="submit">
        <el-form-item label="账号">
          <el-input v-model="form.account" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" :prefix-icon="Lock" type="password" show-password />
        </el-form-item>
        <el-button type="primary" native-type="submit" size="large" :loading="loading" @click="submit">登录</el-button>
        <router-link to="/register">注册新账号</router-link>
      </el-form>
    </section>
  </main>
</template>
