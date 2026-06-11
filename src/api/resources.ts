import request from '@/utils/request'
import type { CreateVpnInstancePayload, Order, Plan, Ticket, TrafficPoint, VpsInstance } from '@/types'

export interface ListResponse<T> {
  records?: T[]
  list?: T[]
  content?: T[]
  items?: T[]
  data?: T[] | ListResponse<T>
}

export function normalizeList<T>(response: T[] | ListResponse<T>): T[] {
  if (Array.isArray(response)) return response
  if (Array.isArray(response.data)) return response.data
  if (response.data && !Array.isArray(response.data)) return normalizeList(response.data)
  return response.records || response.list || response.content || response.items || []
}

export const getPlans = () =>
  request.get<Plan[] | ListResponse<Plan>>('/plans') as unknown as Promise<Plan[] | ListResponse<Plan>>

export const getOrders = () =>
  request.get<Order[] | ListResponse<Order>>('/orders') as unknown as Promise<Order[] | ListResponse<Order>>

export const getInstances = () =>
  request.get<VpsInstance[] | ListResponse<VpsInstance>>('/instances') as unknown as Promise<VpsInstance[] | ListResponse<VpsInstance>>

export const getInstance = (id: string) =>
  request.get<VpsInstance>(`/instances/${id}`) as unknown as Promise<VpsInstance>

export const getInstanceTraffic = (id: string) =>
  request.get<TrafficPoint[] | ListResponse<TrafficPoint>>(`/instances/${id}/traffic/summary`) as unknown as Promise<TrafficPoint[] | ListResponse<TrafficPoint>>

export const getTickets = () =>
  request.get<Ticket[] | ListResponse<Ticket>>('/tickets') as unknown as Promise<Ticket[] | ListResponse<Ticket>>

export const getAdminOrders = () =>
  request.get<Order[] | ListResponse<Order>>('/admin/orders') as unknown as Promise<Order[] | ListResponse<Order>>

export const getAdminInstances = () =>
  request.get<VpsInstance[] | ListResponse<VpsInstance>>('/admin/instances') as unknown as Promise<VpsInstance[] | ListResponse<VpsInstance>>

export const createAdminInstance = (payload: CreateVpnInstancePayload) =>
  request.post<VpsInstance>('/admin/instances', payload) as unknown as Promise<VpsInstance>

export const getAdminTickets = () =>
  request.get<Ticket[] | ListResponse<Ticket>>('/admin/tickets') as unknown as Promise<Ticket[] | ListResponse<Ticket>>
