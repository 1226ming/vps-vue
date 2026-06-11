export type Role = 'USER' | 'ADMIN'

export interface UserInfo {
  id: number
  name: string
  email: string
  roles: Role[]
}

export interface Plan {
  id: number
  name: string
  cpu: string
  memory: string
  disk: string
  traffic: string
  price: number
  featured?: boolean
}

export interface Order {
  id: string
  plan: string
  amount: number
  status: '待支付' | '已支付' | '已取消' | '待审核'
  createdAt: string
}

export interface VpsInstance {
  id: string
  name: string
  ip: string
  os: string
  status: 'running' | 'stopped' | 'error'
  cpu: number
  memory: number
  disk: number
  trafficUsed: number
  trafficLimit: number
  expiresAt: string
  node: string
}

export interface Ticket {
  id: string
  title: string
  status: '处理中' | '已回复' | '已关闭'
  priority: '低' | '中' | '高'
  updatedAt: string
}

export interface TrafficPoint {
  date: string
  inbound: number
  outbound: number
}

export type VpnProtocol = 'OPENVPN' | 'WIREGUARD'

export interface CreateVpnInstancePayload {
  userId: number
  planId: number
  serverId: number
  name: string
  ipAddress: string
  vpnPort: number
  vpnProtocol: VpnProtocol
  osName: string
  trafficLimitGb: number
  expireTime: string
}

export type ServerStatus = 'AVAILABLE' | 'UNAVAILABLE' | 'MAINTENANCE'

export interface ServerPayload {
  name: string
  host: string
  ipAddress?: string
  sshPort: number
  sshUsername: string
  sshPasswordEncrypted?: string
  provider?: string
  region?: string
  cpuCore?: number
  memoryMb?: number
  diskGb?: number
  bandwidthMbps?: number
  status?: ServerStatus
  remark?: string
}

export interface ServerRecord extends ServerPayload {
  id?: number | string
  createdAt?: string
  updatedAt?: string
}
