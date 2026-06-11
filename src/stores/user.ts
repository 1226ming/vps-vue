import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { Role, UserInfo } from '@/types'
import { getToken, removeToken, setToken } from '@/utils/token'
import { loginByUsername, rolesFromUsername } from '@/api/auth'

const USER_INFO_KEY = 'vps_user_info'

const defaultUser: UserInfo = {
  id: 1,
  name: '当前用户',
  email: '',
  roles: ['USER']
}

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() || '')
  const savedUserInfo = localStorage.getItem(USER_INFO_KEY)
  const userInfo = ref<UserInfo | null>(savedUserInfo ? JSON.parse(savedUserInfo) as UserInfo : (token.value ? defaultUser : null))
  const roles = computed<Role[]>(() => userInfo.value?.roles || [])
  const canManageVps = computed(() => roles.value.includes('ADMIN'))

  function saveSession(nextUser: UserInfo, accessToken?: string) {
    const browserToken = getToken()
    token.value = accessToken?.trim() || browserToken || ''
    userInfo.value = nextUser
    if (token.value) setToken(token.value)
    localStorage.setItem(USER_INFO_KEY, JSON.stringify(nextUser))
  }

  async function login(username: string, password: string) {
    const response = await loginByUsername({ username, password })
    const data = response.data || response
    const nextUser: UserInfo = {
      id: data.user?.id || 0,
      name: data.user?.name || username,
      email: data.user?.email || username,
      roles: data.user?.roles || rolesFromUsername(username)
    }
    saveSession(nextUser, data.token || data.accessToken)
  }

  function logout() {
    token.value = ''
    userInfo.value = null
    removeToken()
    localStorage.removeItem(USER_INFO_KEY)
  }

  return { token, userInfo, roles, canManageVps, login, logout }
})
