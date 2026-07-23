<template>
  <CrudPage ref="crudRef" :config="config" :api="bankAccountApi">
    <template #col-index="{ index }">
      {{ index + 1 }}
    </template>

    <template #col-balance="{ row }">
      {{ formatAmount(row.balance) }}
    </template>

    <template #col-status="{ row }">
      <el-switch
        :model-value="row.status === 'enabled'"
        @change="handleToggle(row)"
      />
    </template>

    <template #col-audit="{ row }">
      <div class="text-xs leading-5 text-gray-600">
        <div>创建人：{{ row.createdBy || '-' }}</div>
        <div class="text-gray-400">{{ formatDateTime(row.createdAt) }}</div>
        <div class="mt-1">更新人：{{ row.updatedBy || '-' }}</div>
        <div class="text-gray-400">{{ formatDateTime(row.updatedAt) }}</div>
      </div>
    </template>

    <template #extra-operations="{ row }">
      <span class="op-btn" @click="openFlow(row)">流水</span>
      <span class="op-btn-gray" @click="showLog(row)">日志</span>
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { bankAccountApi } from '@/mock'
import { bankAccounts } from '@/mock/data'
import type { BankAccount } from '@/types'
import { formatDateTime } from '@/utils/format'
import {
  accountCategoryOptions,
  accountTypeOptions,
  bankNameOptions,
  currencyOptions,
} from './bankOptions'

const router = useRouter()
const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '银行信息',
  description: '银行主体账户维护',
  entityLabel: '银行主体',
  moduleKey: 'bank-account',
  hideDelete: true,
  hideStatusToggle: true,
  hideDetail: true,
  keywordOptions: [{ label: '账户名称', value: 'accountName' }],
  keywordPlaceholder: '请输入',
  filters: [
    { param: 'currency', label: '请选择币种', type: 'select', options: currencyOptions, width: 130 },
    { param: 'accountType', label: '请选择账户类型', type: 'select', options: accountTypeOptions, width: 150 },
    {
      param: 'accountCategory',
      label: '请选择账户类别',
      type: 'select',
      options: accountCategoryOptions,
      width: 150,
    },
    {
      param: 'status',
      label: '请选择状态',
      type: 'select',
      options: [
        { label: '启用', value: 'enabled' },
        { label: '停用', value: 'disabled' },
      ],
      width: 120,
    },
  ],
  columns: [
    { prop: '_index', label: '序号', width: 60, align: 'center', slot: 'col-index', tooltip: false },
    { prop: 'code', label: '银行编号', width: 100 },
    { prop: 'accountType', label: '账户类型', width: 110 },
    { prop: 'accountCategory', label: '账户类别', width: 100 },
    { prop: 'bankName', label: '开户银行', width: 120 },
    { prop: 'accountName', label: '账户名称', minWidth: 160 },
    { prop: 'accountNo', label: '账号', width: 160 },
    { prop: 'currency', label: '币种', width: 80 },
    { prop: 'balance', label: '账户金额', width: 110, slot: 'col-balance' },
    { prop: 'remark', label: '备注', minWidth: 140 },
    { prop: 'status', label: '状态', width: 80, slot: 'col-status' },
    { prop: 'createdAt', label: '操作人&时间', width: 170, slot: 'col-audit' },
  ],
  formGroups: [
    {
      title: '账户信息',
      fields: [
        { prop: 'code', label: '银行编号', placeholder: '保存时自动生成', disabledOnEdit: true },
        { prop: 'accountType', label: '账户类型', type: 'select', options: accountTypeOptions, required: true },
        {
          prop: 'accountCategory',
          label: '账户类别',
          type: 'select',
          options: accountCategoryOptions,
          required: true,
        },
        { prop: 'bankName', label: '开户银行', type: 'select', options: bankNameOptions, required: true },
        { prop: 'accountName', label: '账户名称', required: true },
        { prop: 'accountNo', label: '账号', required: true },
        { prop: 'currency', label: '币种', type: 'select', options: currencyOptions, required: true },
        { prop: 'balance', label: '账户金额', type: 'number', min: 0 },
        { prop: 'remark', label: '备注', type: 'textarea', full: true },
      ],
    },
  ],
  detailGroups: [
    {
      title: '账户信息',
      items: [
        { prop: 'code', label: '银行编号' },
        { prop: 'accountType', label: '账户类型' },
        { prop: 'accountCategory', label: '账户类别' },
        { prop: 'bankName', label: '开户银行' },
        { prop: 'accountName', label: '账户名称' },
        { prop: 'accountNo', label: '账号' },
        { prop: 'currency', label: '币种' },
        { prop: 'balance', label: '账户金额', format: 'number' },
        { prop: 'remark', label: '备注', full: true },
        { prop: 'status', label: '状态', format: 'status' },
      ],
    },
  ],
  dialogWidth: 680,
  operationWidth: 150,
  createDefaults: {
    balance: 0,
    createdBy: '蜡笔小新',
    currency: 'CNY',
    accountType: '银行',
    accountCategory: '一般户',
  },
  generateOnCreate: {
    code: () => `BA${String(bankAccounts.length + 1).padStart(4, '0')}`,
  },
}

function formatAmount(value: number | null | undefined) {
  if (value === undefined || value === null || Number.isNaN(value)) return '-'
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function openFlow(row: BankAccount) {
  router.push({ path: '/finance/bank-flow', query: { bankCode: row.code } })
}

function showLog(row: BankAccount) {
  ElMessage.info(`「${row.code}」操作日志为原型预留入口`)
}

async function handleToggle(row: BankAccount) {
  const item = await bankAccountApi.toggleStatus(row.id)
  ElMessage.success(item.status === 'enabled' ? '已启用' : '已停用')
  crudRef.value?.loadData()
}
</script>
