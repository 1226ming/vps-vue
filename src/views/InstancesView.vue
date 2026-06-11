<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { createAdminInstance, getInstances, getPlans, normalizeList } from '@/api/resources'
import { getServers } from '@/api/servers'
import { useUserStore } from '@/stores/user'
import StatusTag from '@/components/StatusTag.vue'
import { formatGb, formatPercent } from '@/utils/format'
import type { CreateVpnInstancePayload, Plan, ServerRecord, VpsInstance } from '@/types'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const instances = ref<VpsInstance[]>([])
const servers = ref<ServerRecord[]>([])
const plans = ref<Plan[]>([])
const formRef = ref<FormInstance>()
const userStore = useUserStore()
const router = useRouter()

const form = reactive<CreateVpnInstancePayload>({
  userId: userStore.userInfo?.id || 0,
  planId: 0,
  serverId: 0,
  name: '',
  ipAddress: '',
  vpnPort: 1194,
  vpnProtocol: 'OPENVPN',
  osName: 'Ubuntu 22.04',
  trafficLimitGb: 100,
  expireTime: ''
})

const positiveNumberRule = (message: string) => ({
  validator: (_rule: unknown, value: number, callback: (error?: Error) => void) => {
    if (Number(value) > 0) callback()
    else callback(new Error(message))
  },
  trigger: 'change'
})

const rules: FormRules<CreateVpnInstancePayload> = {
  userId: [positiveNumberRule('请输入用户 ID')],
  planId: [positiveNumberRule('请选择套餐')],
  serverId: [positiveNumberRule('请选择服务器')],
  name: [{ required: true, message: '请输入实例名称', trigger: 'blur' }],
  ipAddress: [{ required: true, message: '请输入 VPN IP 地址', trigger: 'blur' }],
  vpnPort: [{ required: true, message: '请输入 VPN 端口', trigger: 'blur' }],
  vpnProtocol: [{ required: true, message: '请选择 VPN 协议', trigger: 'change' }],
  osName: [{ required: true, message: '请输入系统名称', trigger: 'blur' }],
  trafficLimitGb: [{ required: true, message: '请输入流量限制', trigger: 'blur' }],
  expireTime: [{ required: true, message: '请选择过期时间', trigger: 'change' }]
}

async function fetchInstances() {
  loading.value = true
  try {
    instances.value = normalizeList(await getInstances())
  } catch (error) {
    instances.value = []
    ElMessage.error('VPS 实例加载失败')
  } finally {
    loading.value = false
  }
}

async function fetchCreateOptions() {
  const [serverResponse, planResponse] = await Promise.all([getServers(), getPlans()])
  servers.value = normalizeList(serverResponse)
  plans.value = normalizeList(planResponse)
}

async function openCreateDialog() {
  dialogVisible.value = true
  form.userId = userStore.userInfo?.id || 0
  if (!form.expireTime) {
    const defaultExpire = new Date()
    defaultExpire.setMonth(defaultExpire.getMonth() + 1)
    form.expireTime = defaultExpire.toISOString().slice(0, 19)
  }
  try {
    await fetchCreateOptions()
  } catch (error) {
    servers.value = []
    plans.value = []
    ElMessage.error('服务器或套餐列表加载失败')
  }
}

async function submitCreate() {
  if (!formRef.value) return
  await formRef.value.validate()
  saving.value = true
  try {
    await createAdminInstance({ ...form })
    ElMessage.success('VPN 实例创建成功')
    dialogVisible.value = false
    await fetchInstances()
  } catch (error) {
    ElMessage.error('VPN 实例创建失败，请检查后端接口和表单参数')
  } finally {
    saving.value = false
  }
}

function goServerManagement() {
  dialogVisible.value = false
  router.push('/admin/nodes')
}

onMounted(fetchInstances)
</script>

<template>
  <section class="panel">
    <div class="panel-head">
      <h2>实例列表</h2>
      <el-button type="primary" @click="openCreateDialog">新建 VPS</el-button>
    </div>
    <el-table v-loading="loading" :data="instances" empty-text="暂无 VPS 实例">
      <el-table-column prop="name" label="名称" min-width="150" />
      <el-table-column prop="ip" label="IP" width="140" />
      <el-table-column prop="os" label="系统" min-width="140" />
      <el-table-column label="状态" width="100">
        <template #default="{ row }"><StatusTag :status="row.status" /></template>
      </el-table-column>
      <el-table-column label="流量" min-width="180">
        <template #default="{ row }">
          <el-progress :percentage="Math.round(row.trafficUsed / row.trafficLimit * 100)" />
          <small>{{ formatGb(row.trafficUsed) }} / {{ formatGb(row.trafficLimit) }}</small>
        </template>
      </el-table-column>
      <el-table-column label="CPU" width="100">
        <template #default="{ row }">{{ formatPercent(row.cpu) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="190">
        <template #default="{ row }">
          <RouterLink :to="`/instances/${row.id}`">详情</RouterLink>
          <RouterLink :to="`/instances/${row.id}/traffic`">流量</RouterLink>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新建 VPN 实例" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="126px">
        <div class="dialog-toolbar">
          <span>先选择已连接服务器，再创建该服务器上的 VPN 实例。</span>
          <el-button link type="primary" @click="goServerManagement">连接新服务器</el-button>
        </div>
        <div class="form-grid">
          <el-form-item label="用户 ID" prop="userId">
            <el-input-number v-model="form.userId" :min="1" controls-position="right" />
          </el-form-item>
          <el-form-item label="套餐" prop="planId">
            <el-select v-model="form.planId" placeholder="选择套餐">
              <el-option v-for="plan in plans" :key="plan.id" :label="plan.name" :value="Number(plan.id)" />
            </el-select>
          </el-form-item>
          <el-form-item label="服务器" prop="serverId">
            <el-select v-model="form.serverId" placeholder="选择服务器">
              <el-option
                v-for="server in servers"
                :key="server.id"
                :label="`${server.name}（${server.host}）`"
                :value="Number(server.id)"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="实例名称" prop="name">
            <el-input v-model="form.name" placeholder="用户A的VPN" />
          </el-form-item>
          <el-form-item label="VPN IP" prop="ipAddress">
            <el-input v-model="form.ipAddress" placeholder="10.8.0.2" />
          </el-form-item>
          <el-form-item label="VPN 端口" prop="vpnPort">
            <el-input-number v-model="form.vpnPort" :min="1" :max="65535" controls-position="right" />
          </el-form-item>
          <el-form-item label="VPN 协议" prop="vpnProtocol">
            <el-select v-model="form.vpnProtocol">
              <el-option label="OpenVPN" value="OPENVPN" />
              <el-option label="WireGuard" value="WIREGUARD" />
            </el-select>
          </el-form-item>
          <el-form-item label="系统名称" prop="osName">
            <el-input v-model="form.osName" placeholder="Ubuntu 22.04" />
          </el-form-item>
          <el-form-item label="流量 GB" prop="trafficLimitGb">
            <el-input-number v-model="form.trafficLimitGb" :min="1" controls-position="right" />
          </el-form-item>
          <el-form-item label="过期时间" prop="expireTime">
            <el-date-picker
              v-model="form.expireTime"
              type="datetime"
              value-format="YYYY-MM-DDTHH:mm:ss"
              placeholder="选择过期时间"
            />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submitCreate">创建</el-button>
      </template>
    </el-dialog>
  </section>
</template>
