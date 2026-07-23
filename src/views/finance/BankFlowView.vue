<template>
  <CrudPage :config="config" :api="bankFlowApi">
    <template #header-actions>
      <el-button type="primary" @click="handleImport">导入</el-button>
      <el-button @click="handleDownloadTemplate">下载模板</el-button>
    </template>

    <template #col-index="{ index }">
      {{ index + 1 }}
    </template>

    <template #col-amount="{ row }">
      <span :class="amountClass(row.amount)">{{ formatAmount(row.amount) }}</span>
    </template>

    <template #col-balance="{ row }">
      {{ formatAmount(row.balance) }}
    </template>

    <template #col-operator="{ row }">
      <div class="text-xs leading-5 text-gray-600">
        <div>{{ row.operator || '-' }}</div>
        <div class="text-gray-400">{{ row.operatedAt || formatDateTime(row.updatedAt) }}</div>
      </div>
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { bankFlowApi } from '@/mock'
import { formatDateTime } from '@/utils/format'
import { docTypeOptions, txTypeOptions } from './bankOptions'

const config: CrudPageConfig = {
  title: '银行流水',
  description: '银行账户交易流水查询与导入',
  entityLabel: '银行流水',
  moduleKey: 'bank-flow',
  hideCreate: true,
  hideEdit: true,
  hideDelete: true,
  hideStatusToggle: true,
  hideDetail: true,
  hideOperations: true,
  keywordOptions: [
    { label: '关联单号', value: 'relatedNo' },
    { label: '流水号', value: 'flowNo' },
    { label: '银行编号', value: 'bankCode' },
  ],
  keywordPlaceholder: '请输入',
  filters: [
    { param: 'docType', label: '请选择单据类型', type: 'select', options: docTypeOptions, width: 150 },
    { param: 'txType', label: '请选择交易类型', type: 'select', options: txTypeOptions, width: 150 },
    { param: 'date', label: '交易日期', type: 'daterange' },
    // 隐藏字段：从银行信息「流水」跳转时通过路由 bankCode 注入
    { param: 'bankCode', label: '银行编号', type: 'select', options: [], width: 120 },
  ],
  columns: [
    { prop: '_index', label: '序号', width: 60, align: 'center', slot: 'col-index', tooltip: false },
    { prop: 'flowNo', label: '流水号', width: 140 },
    { prop: 'bankCode', label: '银行编号', width: 100 },
    { prop: 'bankName', label: '开户银行', width: 110 },
    { prop: 'accountName', label: '账户名称', minWidth: 150 },
    { prop: 'accountNo', label: '账号', width: 140 },
    { prop: 'currency', label: '币种', width: 80 },
    { prop: 'txType', label: '交易类型', width: 100 },
    { prop: 'txDate', label: '交易日期', width: 110 },
    { prop: 'amount', label: '交易金额', width: 110, slot: 'col-amount' },
    { prop: 'balance', label: '余额', width: 110, slot: 'col-balance' },
    { prop: 'docType', label: '单据类型', width: 100 },
    { prop: 'relatedNo', label: '关联单号', width: 130 },
    { prop: 'docRemark', label: '单据备注', minWidth: 140 },
    { prop: 'operator', label: '操作人&操作时间', width: 160, slot: 'col-operator' },
  ],
  formGroups: [],
  detailGroups: [],
}

function formatAmount(value: number | null | undefined) {
  if (value === undefined || value === null || Number.isNaN(value)) return '-'
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function amountClass(amount: number) {
  if (amount > 0) return 'text-emerald-600'
  if (amount < 0) return 'text-red-500'
  return 'text-gray-500'
}

function handleImport() {
  ElMessage.info('流水导入为原型预留入口')
}

function handleDownloadTemplate() {
  ElMessage.success('模板下载任务已提交（原型预留）')
}
</script>
