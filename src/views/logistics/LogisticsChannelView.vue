<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="logisticsChannelApi"
      @create="openCreate"
      @edit="openEdit"
    >
      <template #header-actions>
        <el-button type="primary" @click="openCreate">添加物流渠道</el-button>
      </template>

      <template #col-status="{ row }">
        <el-switch
          :model-value="row.status === 'enabled'"
          @change="handleToggle(row)"
        />
      </template>

      <template #col-plans="{ row }">
        <el-popover v-if="resolvePlans(row.planIds).length" placement="bottom" :width="420" trigger="click">
          <template #reference>
            <span class="text-blue-600 cursor-pointer hover:underline inline-flex items-center gap-0.5">
              {{ resolvePlans(row.planIds).length }} 个方案
              <el-icon :size="12"><ArrowDown /></el-icon>
            </span>
          </template>
          <el-table :data="resolvePlans(row.planIds)" size="small" border>
            <el-table-column prop="name" label="物流方案名称" min-width="120" />
            <el-table-column prop="provider" label="物流商" width="100" />
            <el-table-column prop="transportMode" label="运输方式" width="90" />
          </el-table>
        </el-popover>
        <span v-else class="text-gray-400">-</span>
      </template>

      <template #col-estimatedDays="{ row }">
        {{ row.estimatedDays }}天
      </template>
    </CrudPage>

    <LogisticsChannelFormDialog
      v-model="formVisible"
      :editing-id="editingId"
      :initial="editingRow"
      :submitting="submitting"
      @submit="handleSubmit"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { ArrowDown } from '@element-plus/icons-vue'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { logisticsChannelApi } from '@/mock'
import { logisticsPlans } from '@/mock/data'
import type { LogisticsChannel, LogisticsPlan } from '@/types'
import LogisticsChannelFormDialog from './LogisticsChannelFormDialog.vue'

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '物流渠道',
  description: '物流渠道档案与关联物流方案维护',
  entityLabel: '物流渠道',
  moduleKey: 'logistics-channel',
  customForm: true,
  hideCreate: true,
  hideStatusToggle: true,
  keywordOptions: [{ label: '物流渠道', value: 'name' }],
  keywordPlaceholder: '搜索内容',
  filters: [
    {
      param: 'status',
      label: '状态',
      type: 'select',
      options: [
        { label: '启用', value: 'enabled' },
        { label: '停用', value: 'disabled' },
      ],
      width: 110,
    },
  ],
  columns: [
    { prop: 'name', label: '物流渠道', minWidth: 140 },
    { prop: 'status', label: '状态', width: 90, slot: 'col-status' },
    { prop: 'planIds', label: '关联物流方案', width: 130, slot: 'col-plans' },
    { prop: 'description', label: '渠道描述', minWidth: 200 },
    { prop: 'estimatedDays', label: '预计整体时效', width: 120, slot: 'col-estimatedDays' },
    { prop: 'updatedBy', label: '最近编辑人', width: 100 },
    { prop: 'updatedAt', label: '更新时间', width: 170, format: 'datetime' },
  ],
  formGroups: [],
  detailGroups: [
    {
      title: '基本信息',
      items: [
        { prop: 'name', label: '物流渠道' },
        { prop: 'description', label: '渠道描述', full: true },
        { prop: 'estimatedDays', label: '预计整体时效', suffix: '天' },
        { prop: 'status', label: '状态', format: 'status' },
      ],
    },
  ],
  deleteMessage: '删除后关联的物流方案引用将解除，确认删除所选物流渠道？',
}

function resolvePlans(planIds: number[]): LogisticsPlan[] {
  return planIds
    .map((id) => logisticsPlans.find((p) => p.id === id))
    .filter((p): p is LogisticsPlan => !!p)
}

const formVisible = ref(false)
const editingId = ref<number | null>(null)
const editingRow = ref<LogisticsChannel | null>(null)
const submitting = ref(false)

function openCreate() {
  editingId.value = null
  editingRow.value = null
  formVisible.value = true
}

function openEdit(row: LogisticsChannel) {
  editingId.value = row.id
  editingRow.value = row
  formVisible.value = true
}

async function handleSubmit(payload: {
  name: string
  description: string
  estimatedDays: number
  planIds: number[]
  status: 'enabled' | 'disabled'
}) {
  submitting.value = true
  try {
    if (editingId.value) {
      await logisticsChannelApi.update(editingId.value, payload)
      ElMessage.success('保存成功')
    } else {
      await logisticsChannelApi.create(payload as any)
      ElMessage.success('添加成功')
    }
    formVisible.value = false
    crudRef.value?.loadData()
  } finally {
    submitting.value = false
  }
}

async function handleToggle(row: LogisticsChannel) {
  const item = await logisticsChannelApi.toggleStatus(row.id)
  ElMessage.success(item.status === 'enabled' ? '已启用' : '已停用')
  crudRef.value?.loadData()
}
</script>
