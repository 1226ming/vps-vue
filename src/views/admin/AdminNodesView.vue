<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus, Refresh } from '@element-plus/icons-vue'
import { createServer, getServers, serverStatusOptions, type ServerListResponse } from '@/api/servers'
import StatusTag from '@/components/StatusTag.vue'
import type { ServerPayload, ServerRecord } from '@/types'

const loading = ref(false)
const saving = ref(false)
const dialogVisible = ref(false)
const servers = ref<ServerRecord[]>([])
const formRef = ref<FormInstance>()

const form = reactive<ServerPayload>({
  name: '',
  host: '',
  ipAddress: '',
  sshPort: 22,
  sshUsername: 'root',
  sshPasswordEncrypted: '',
  provider: '',
  region: '',
  cpuCore: undefined,
  memoryMb: undefined,
  diskGb: undefined,
  bandwidthMbps: undefined,
  status: 'AVAILABLE',
  remark: ''
})

const rules: FormRules<ServerPayload> = {
  name: [{ required: true, message: '请输入服务器名称', trigger: 'blur' }],
  host: [{ required: true, message: '请输入服务器 Host', trigger: 'blur' }],
  sshPort: [{ required: true, message: '请输入 SSH 端口', trigger: 'blur' }],
  sshUsername: [{ required: true, message: '请输入 SSH 用户名', trigger: 'blur' }]
}

function normalizeServers(response: ServerRecord[] | ServerListResponse): ServerRecord[] {
  if (Array.isArray(response)) return response
  if (Array.isArray(response.data)) return response.data
  if (response.data && !Array.isArray(response.data)) return normalizeServers(response.data)
  return response.records || response.list || response.content || []
}

async function fetchServers() {
  loading.value = true
  try {
    const response = await getServers()
    servers.value = normalizeServers(response)
  } catch (error) {
    servers.value = []
    ElMessage.error('服务器列表加载失败，请确认后端服务和管理员 Token')
  } finally {
    loading.value = false
  }
}

function resetForm() {
  Object.assign(form, {
    name: '',
    host: '',
    ipAddress: '',
    sshPort: 22,
    sshUsername: 'root',
    sshPasswordEncrypted: '',
    provider: '',
    region: '',
    cpuCore: undefined,
    memoryMb: undefined,
    diskGb: undefined,
    bandwidthMbps: undefined,
    status: 'AVAILABLE',
    remark: ''
  })
  formRef.value?.clearValidate()
}

function openCreateDialog() {
  resetForm()
  dialogVisible.value = true
}

function cleanPayload(): ServerPayload {
  const payload: ServerPayload = {
    name: form.name,
    host: form.host,
    sshPort: form.sshPort,
    sshUsername: form.sshUsername,
    status: form.status || 'AVAILABLE'
  }
  Object.entries(form).forEach(([key, value]) => {
    if (value !== '' && value !== undefined && value !== null) {
      Object.assign(payload, { [key]: value })
    }
  })
  return payload
}

async function submit() {
  if (!formRef.value) return
  await formRef.value.validate()
  saving.value = true
  try {
    await createServer(cleanPayload())
    ElMessage.success('服务器创建成功')
    dialogVisible.value = false
    await fetchServers()
  } catch (error) {
    ElMessage.error('服务器创建失败，请检查必填字段、Token 和后端日志')
  } finally {
    saving.value = false
  }
}

onMounted(fetchServers)
</script>

<template>
  <div class="page-stack">
    <section class="panel">
      <div class="panel-head">
        <div>
          <h2>服务器管理</h2>
          <p class="panel-subtitle">数据来自后端 /api/admin/servers</p>
        </div>
        <div class="action-row">
          <el-button :icon="Refresh" :loading="loading" @click="fetchServers">刷新</el-button>
          <el-button type="primary" :icon="Plus" @click="openCreateDialog">新增服务器</el-button>
        </div>
      </div>

      <el-table v-loading="loading" :data="servers" empty-text="暂无服务器数据">
        <el-table-column prop="name" label="服务器名称" min-width="150" />
        <el-table-column prop="host" label="Host" min-width="180" />
        <el-table-column prop="ipAddress" label="IP 地址" min-width="130" />
        <el-table-column prop="sshPort" label="SSH" width="86" />
        <el-table-column prop="provider" label="服务商" width="110" />
        <el-table-column prop="region" label="区域" width="110" />
        <el-table-column label="规格" min-width="180">
          <template #default="{ row }">
            {{ row.cpuCore || '-' }} 核 / {{ row.memoryMb || '-' }} MB / {{ row.diskGb || '-' }} GB
          </template>
        </el-table-column>
        <el-table-column label="状态" width="110">
          <template #default="{ row }"><StatusTag :status="row.status || 'AVAILABLE'" /></template>
        </el-table-column>
        <el-table-column prop="remark" label="备注" min-width="150" show-overflow-tooltip />
      </el-table>
    </section>

    <el-dialog v-model="dialogVisible" title="新增服务器" width="720px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="132px">
        <div class="form-grid">
          <el-form-item label="服务器名称" prop="name">
            <el-input v-model="form.name" placeholder="服务器名称" />
          </el-form-item>
          <el-form-item label="Host" prop="host">
            <el-input v-model="form.host" placeholder="server.example.com" />
          </el-form-item>
          <el-form-item label="IP 地址">
            <el-input v-model="form.ipAddress" placeholder="1.2.3.4" />
          </el-form-item>
          <el-form-item label="SSH 端口" prop="sshPort">
            <el-input-number v-model="form.sshPort" :min="1" :max="65535" controls-position="right" />
          </el-form-item>
          <el-form-item label="SSH 用户名" prop="sshUsername">
            <el-input v-model="form.sshUsername" placeholder="root" />
          </el-form-item>
          <el-form-item label="SSH 密码密文">
            <el-input v-model="form.sshPasswordEncrypted" type="password" show-password placeholder="encrypted-password" />
          </el-form-item>
          <el-form-item label="服务商">
            <el-input v-model="form.provider" placeholder="阿里云" />
          </el-form-item>
          <el-form-item label="区域">
            <el-input v-model="form.region" placeholder="杭州" />
          </el-form-item>
          <el-form-item label="CPU 核数">
            <el-input-number v-model="form.cpuCore" :min="0" controls-position="right" />
          </el-form-item>
          <el-form-item label="内存 MB">
            <el-input-number v-model="form.memoryMb" :min="0" controls-position="right" />
          </el-form-item>
          <el-form-item label="磁盘 GB">
            <el-input-number v-model="form.diskGb" :min="0" controls-position="right" />
          </el-form-item>
          <el-form-item label="带宽 Mbps">
            <el-input-number v-model="form.bandwidthMbps" :min="0" controls-position="right" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="form.status">
              <el-option v-for="item in serverStatusOptions" :key="item.value" :label="item.label" :value="item.value" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="submit">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>
