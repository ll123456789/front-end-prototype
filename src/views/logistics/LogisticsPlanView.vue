<template>
  <div>
    <CrudPage
      ref="crudRef"
      :config="config"
      :api="logisticsPlanApi"
      @create="openCreate"
      @edit="openEdit"
    >
      <template #header-actions>
        <el-button type="primary" @click="openCreate">添加方案</el-button>
      </template>

      <template #col-status="{ row }">
        <el-switch
          :model-value="row.status === 'enabled'"
          @change="handleToggle(row)"
        />
      </template>

      <template #col-origins="{ row }">
        {{ formatList(row.origins) }}
      </template>

      <template #col-destinations="{ row }">
        {{ formatList(row.destinations) }}
      </template>

      <template #col-cargoAttrs="{ row }">
        {{ formatCargo(row.cargoAttrs) }}
      </template>
    </CrudPage>

    <LogisticsPlanFormDialog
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
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { logisticsPlanApi } from '@/mock'
import { logisticsPlans } from '@/mock/data'
import type { LogisticsPlan } from '@/types'
import LogisticsPlanFormDialog from './LogisticsPlanFormDialog.vue'
import type { LogisticsPlanFormPayload } from './LogisticsPlanFormDialog.vue'
import {
  channelOptions,
  destinationOptions,
  originOptions,
  transportModeOptions,
  yesNoOptions,
} from './planOptions'

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '物流方案',
  description: '物流商方案、业务范围与运费规则维护',
  entityLabel: '物流方案',
  moduleKey: 'logistics-plan',
  customForm: true,
  hideCreate: true,
  hideStatusToggle: true,
  keywordOptions: [
    { label: '方案名称', value: 'name' },
    { label: '方案编码', value: 'code' },
    { label: '物流商', value: 'provider' },
  ],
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
    { param: 'transportMode', label: '运输方式', type: 'select', options: transportModeOptions, width: 120 },
    { param: 'channel', label: '物流渠道', type: 'select', options: channelOptions, width: 140 },
    { param: 'taxInclusive', label: '是否包税', type: 'select', options: yesNoOptions, width: 110 },
    { param: 'origins', label: '支持发货地', type: 'select', options: originOptions, width: 130 },
    { param: 'destinations', label: '支持目的国家', type: 'select', options: destinationOptions, width: 140 },
  ],
  columns: [
    { prop: 'code', label: '方案编码', width: 130 },
    { prop: 'name', label: '物流商方案名称', minWidth: 160 },
    { prop: 'status', label: '状态', width: 80, slot: 'col-status' },
    { prop: 'provider', label: '物流商', width: 110 },
    { prop: 'transportMode', label: '运输方式', width: 90 },
    { prop: 'channel', label: '物流渠道', width: 130 },
    { prop: 'firstCarrier', label: '头程承运商', width: 120 },
    { prop: 'lastCarrier', label: '尾程承运商', width: 110 },
    { prop: 'cutoffTime', label: '出运/截止时间', width: 120 },
    { prop: 'origins', label: '支持发货地', width: 130, slot: 'col-origins' },
    { prop: 'destinations', label: '支持目的国家', width: 120, slot: 'col-destinations' },
    { prop: 'cargoAttrs', label: '可接货物属性', width: 110, slot: 'col-cargoAttrs' },
  ],
  formGroups: [],
  detailGroups: [
    {
      title: '基础信息',
      items: [
        { prop: 'code', label: '方案编码' },
        { prop: 'name', label: '方案名称' },
        { prop: 'provider', label: '物流商' },
        { prop: 'transportMode', label: '运输方式' },
        { prop: 'channel', label: '物流渠道' },
        { prop: 'cutoffTime', label: '出运/截止时间' },
        { prop: 'firstCarrier', label: '头程承运商' },
        { prop: 'lastCarrier', label: '尾程承运商' },
        { prop: 'status', label: '状态', format: 'status' },
      ],
    },
    {
      title: '业务范围',
      items: [
        { prop: 'origins', label: '支持发货地' },
        { prop: 'destinations', label: '支持目的国' },
        { prop: 'cargoAttrs', label: '可接货物属性' },
        { prop: 'taxInclusive', label: '是否包税' },
        { prop: 'generalTrade', label: '是否接一般贸易' },
      ],
    },
    {
      title: '运费规则',
      items: [
        { prop: 'billingMethod', label: '计费方式' },
        { prop: 'volumeWeightRatio', label: '体积重量比' },
        { prop: 'minVolume', label: '单票最低消费体积', suffix: 'CBM' },
        { prop: 'weightRule', label: '计重规则' },
        { prop: 'volumeParam', label: '材积参数' },
        { prop: 'minWeight', label: '单票最小计费重', suffix: 'KG' },
      ],
    },
  ],
  deleteMessage: '删除后关联的物流渠道引用将解除，确认删除所选物流方案？',
  operationWidth: 140,
}

function formatList(arr: string[] | undefined) {
  return arr?.length ? arr.join('; ') : '-'
}

function formatCargo(arr: string[] | undefined) {
  if (!arr?.length) return '-'
  return arr.map((v) => (v === '普货' ? '普' : v)).join('; ')
}

const formVisible = ref(false)
const editingId = ref<number | null>(null)
const editingRow = ref<LogisticsPlan | null>(null)
const submitting = ref(false)

function openCreate() {
  editingId.value = null
  editingRow.value = null
  formVisible.value = true
}

function openEdit(row: LogisticsPlan) {
  editingId.value = row.id
  editingRow.value = row
  formVisible.value = true
}

function nextPlanCode() {
  const seq = logisticsPlans.length + 1
  return `JX${String(seq).padStart(2, '0')}HP${String(seq).padStart(4, '0')}`
}

async function handleSubmit(payload: LogisticsPlanFormPayload) {
  submitting.value = true
  try {
    if (editingId.value) {
      await logisticsPlanApi.update(editingId.value, payload)
      ElMessage.success('保存成功')
    } else {
      await logisticsPlanApi.create({
        ...payload,
        code: payload.code || nextPlanCode(),
        status: 'enabled',
      } as any)
      ElMessage.success('添加成功')
    }
    formVisible.value = false
    crudRef.value?.loadData()
  } finally {
    submitting.value = false
  }
}

async function handleToggle(row: LogisticsPlan) {
  const item = await logisticsPlanApi.toggleStatus(row.id)
  ElMessage.success(item.status === 'enabled' ? '已启用' : '已停用')
  crudRef.value?.loadData()
}
</script>
