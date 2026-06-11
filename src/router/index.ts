import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/stores/user'
import type { Role } from '@/types'

const routes: RouteRecordRaw[] = [
  { path: '/', redirect: '/dashboard' },
  {
    path: '/login',
    component: () => import('@/views/LoginView.vue'),
    meta: { guest: true }
  },
  {
    path: '/register',
    component: () => import('@/views/RegisterView.vue'),
    meta: { guest: true }
  },
  {
    path: '/',
    component: () => import('@/layout/UserLayout.vue'),
    meta: { role: 'USER' },
    children: [
      { path: 'dashboard', component: () => import('@/views/DashboardView.vue'), meta: { title: '用户首页' } },
      { path: 'plans', component: () => import('@/views/PlansView.vue'), meta: { title: '套餐列表' } },
      { path: 'orders', component: () => import('@/views/OrdersView.vue'), meta: { title: '我的订单' } },
      { path: 'instances', component: () => import('@/views/InstancesView.vue'), meta: { title: '我的 VPS', adminOnly: true } },
      { path: 'instances/:id', component: () => import('@/views/InstanceDetailView.vue'), meta: { title: 'VPS 详情', adminOnly: true } },
      { path: 'instances/:id/traffic', component: () => import('@/views/TrafficView.vue'), meta: { title: '流量明细', adminOnly: true } },
      { path: 'tickets', component: () => import('@/views/TicketsView.vue'), meta: { title: '工单' } }
    ]
  },
  {
    path: '/admin',
    component: () => import('@/layout/AdminLayout.vue'),
    meta: { role: 'ADMIN' },
    children: [
      { path: 'dashboard', component: () => import('@/views/admin/AdminDashboardView.vue'), meta: { title: '管理首页' } },
      { path: 'nodes', component: () => import('@/views/admin/AdminNodesView.vue'), meta: { title: '节点管理' } },
      { path: 'instances', component: () => import('@/views/admin/AdminInstancesView.vue'), meta: { title: '实例管理' } },
      { path: 'orders', component: () => import('@/views/admin/AdminOrdersView.vue'), meta: { title: '订单管理' } },
      { path: 'tickets', component: () => import('@/views/admin/AdminTicketsView.vue'), meta: { title: '工单管理' } }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to) => {
  const userStore = useUserStore()
  if (to.meta.guest) return true
  if (!userStore.token) return '/login'
  const requiredRole = to.meta.role as Role | undefined
  if (requiredRole && !userStore.roles.includes(requiredRole)) {
    return userStore.roles.includes('ADMIN') ? '/admin/dashboard' : '/dashboard'
  }
  if (to.meta.adminOnly && !userStore.canManageVps) return '/dashboard'
  return true
})

export default router
