<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Box, DataBoard, Headset, Memo, Monitor, SwitchButton } from '@element-plus/icons-vue'
import { usePermissionStore } from '@/stores/permission'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const menus = permissionStore.getMenus('ADMIN')
const title = computed(() => route.meta.title || '管理后台')
const icons = [DataBoard, Monitor, Box, Memo, Headset]

function logout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container class="app-shell admin-shell">
    <el-aside class="app-sidebar" width="248px">
      <div class="brand admin-brand">
        <span class="brand-mark">A</span>
        <div>
          <strong>VPS 管理平台</strong>
          <small>管理后台</small>
        </div>
      </div>
      <el-menu :default-active="route.path" router>
        <el-menu-item v-for="(item, index) in menus" :key="item.path" :index="item.path">
          <el-icon><component :is="icons[index]" /></el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="app-header">
        <div>
          <h1>{{ title }}</h1>
          <p>平台运营与资源管理</p>
        </div>
        <el-button :icon="SwitchButton" @click="logout">退出</el-button>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
