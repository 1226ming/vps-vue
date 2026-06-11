<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { DataBoard, Monitor, ShoppingCart, SwitchButton, Ticket } from '@element-plus/icons-vue'
import { usePermissionStore } from '@/stores/permission'
import { useUserStore } from '@/stores/user'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const permissionStore = usePermissionStore()
const menus = computed(() => permissionStore.getMenus('USER').filter((item) => !item.adminOnly || userStore.canManageVps))
const title = computed(() => route.meta.title || 'VPS 管理平台')

const iconMap = new Map([
  ['/dashboard', DataBoard],
  ['/plans', ShoppingCart],
  ['/orders', ShoppingCart],
  ['/instances', Monitor],
  ['/tickets', Ticket]
])

function logout() {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container class="app-shell">
    <el-aside class="app-sidebar" width="248px">
      <div class="brand">
        <span class="brand-mark">V</span>
        <div>
          <strong>VPS 管理平台</strong>
          <small>用户控制台</small>
        </div>
      </div>
      <el-menu :default-active="route.path" router>
        <el-menu-item v-for="item in menus" :key="item.path" :index="item.path">
          <el-icon><component :is="iconMap.get(item.path) || Monitor" /></el-icon>
          <span>{{ item.label }}</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-container>
      <el-header class="app-header">
        <div>
          <h1>{{ title }}</h1>
          <p>{{ userStore.userInfo?.email }}</p>
        </div>
        <el-button :icon="SwitchButton" @click="logout">退出</el-button>
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>
