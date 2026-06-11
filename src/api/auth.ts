import type { Role, UserInfo } from '@/types'

export interface LoginPayload {
  username: string
  password: string
}

export interface LoginResponse {
  token?: string
  accessToken?: string
  data?: LoginResponse
  user?: Partial<UserInfo>
}

export function isAdminUsername(username: string) {
  const value = username.trim().toLowerCase()
  return value === 'admin' || value === 'administrator' || value === 'root' || value.startsWith('admin@')
}

export function rolesFromUsername(username: string): Role[] {
  return isAdminUsername(username) ? ['USER', 'ADMIN'] : ['USER']
}

export async function loginByUsername(payload: LoginPayload) {
  const response = await fetch('/api/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  })

  if (!response.ok) {
    throw new Error('登录失败')
  }

  return await response.json() as LoginResponse
}
