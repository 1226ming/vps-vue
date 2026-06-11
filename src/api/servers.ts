import request from '@/utils/request'
import type { ServerStatus, ServerRecord, ServerPayload } from '@/types'

export interface ServerListResponse {
  records?: ServerRecord[]
  list?: ServerRecord[]
  content?: ServerRecord[]
  data?: ServerRecord[] | ServerListResponse
}

export const serverStatusOptions: Array<{ label: string; value: ServerStatus }> = [
  { label: '可用', value: 'AVAILABLE' },
  { label: '不可用', value: 'UNAVAILABLE' },
  { label: '维护中', value: 'MAINTENANCE' }
]

export function getServers() {
  return request.get<ServerRecord[] | ServerListResponse>('/admin/servers') as unknown as Promise<ServerRecord[] | ServerListResponse>
}

export function createServer(payload: ServerPayload) {
  return request.post<ServerRecord>('/admin/servers', payload) as unknown as Promise<ServerRecord>
}
