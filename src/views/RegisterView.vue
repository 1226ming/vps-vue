<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { Message, User } from '@element-plus/icons-vue'
import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const form = ref({ name: '', email: '', password: '' })

async function submit() {
  await userStore.login(form.value.email, form.value.password)
  router.push('/dashboard')
}
</script>

<template>
  <main class="auth-page">
    <section class="auth-panel">
      <div class="auth-copy">
        <span>创建账号</span>
        <h1>开始使用 VPS 控制台</h1>
        <p>注册后即可购买套餐、创建订单并跟踪实例状态。</p>
      </div>
      <el-form class="auth-form" :model="form" label-position="top" @submit.prevent="submit">
        <el-form-item label="用户名">
          <el-input v-model="form.name" :prefix-icon="User" />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" :prefix-icon="Message" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" show-password />
        </el-form-item>
        <el-button type="primary" native-type="submit" size="large" @click="submit">注册</el-button>
        <router-link to="/login">已有账号，去登录</router-link>
      </el-form>
    </section>
  </main>
</template>
