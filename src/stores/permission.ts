import { defineStore } from 'pinia'
import { computed } from 'vue'
import type { Role } from '@/types'

const menus = {
  USER: [
    { label: '用户首页', path: '/dashboard' },
    { label: '套餐列表', path: '/plans' },
    { label: '我的订单', path: '/orders' },
    { label: '我的 VPS', path: '/instances', adminOnly: true },
    { label: '工单', path: '/tickets' }
  ],
  ADMIN: [
    { label: '管理首页', path: '/admin/dashboard' },
    { label: '节点管理', path: '/admin/nodes' },
    { label: '实例管理', path: '/admin/instances' },
    { label: '订单管理', path: '/admin/orders' },
    { label: '工单管理', path: '/admin/tickets' }
  ]
}

export const usePermissionStore = defineStore('permission', () => {
  const getMenus = computed(() => (role: Role) => menus[role])
  return { getMenus }
})
