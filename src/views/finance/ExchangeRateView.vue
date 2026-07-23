<template>
  <CrudPage :config="config" :api="exchangeRateApi">
    <template #col-index="{ index }">
      {{ index + 1 }}
    </template>

    <template #col-rate="{ row }">
      {{ formatRate(row.rate) }}
    </template>

    <template #col-audit="{ row }">
      <div class="text-xs leading-5 text-gray-600">
        <div>创建：{{ row.createdBy || '-' }} {{ formatDateTime(row.createdAt) }}</div>
        <div class="text-gray-400">更新：{{ row.updatedBy || '-' }} {{ formatDateTime(row.updatedAt) }}</div>
      </div>
    </template>

    <template #extra-operations="{ row }">
      <span class="op-btn-gray" @click="showLog(row)">日志</span>
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import { ElMessage } from 'element-plus'
import CrudPage from '@/components/crud/CrudPage.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { exchangeRateApi } from '@/mock'
import type { ExchangeRate } from '@/types'
import { formatDateTime } from '@/utils/format'
import { currencyOptions } from './bankOptions'

/** 汇率页币种不含 CNY（对人民币报价） */
const rateCurrencyOptions = currencyOptions.filter((o) => o.value !== 'CNY')

const config: CrudPageConfig = {
  title: '汇率维护',
  description: '外币对人民币汇率维护；汇率价格为 1 外币兑换人民币金额',
  entityLabel: '汇率',
  moduleKey: 'exchange-rate',
  hideKeyword: true,
  keywordPlaceholder: '',
  hideDelete: true,
  hideStatusToggle: true,
  hideDetail: true,
  filters: [
    { param: 'currency', label: '请选择币种', type: 'select', options: rateCurrencyOptions, width: 140 },
    { param: 'date', label: '汇率日期', type: 'daterange' },
  ],
  columns: [
    { prop: '_index', label: '序号', width: 70, align: 'center', slot: 'col-index', tooltip: false },
    { prop: 'rateDate', label: '汇率日期', width: 130 },
    { prop: 'currency', label: '币种', width: 100 },
    { prop: 'rate', label: '汇率价格', width: 140, slot: 'col-rate' },
    { prop: 'createdAt', label: '操作人&时间', minWidth: 280, slot: 'col-audit' },
  ],
  formGroups: [
    {
      title: '汇率信息',
      fields: [
        { prop: 'rateDate', label: '汇率日期', type: 'date', required: true },
        { prop: 'currency', label: '币种', type: 'select', options: rateCurrencyOptions, required: true },
        {
          prop: 'rate',
          label: '汇率价格',
          type: 'number',
          required: true,
          min: 0,
          precision: 4,
          placeholder: '1 外币 = ? 人民币',
        },
      ],
    },
  ],
  detailGroups: [
    {
      title: '汇率信息',
      items: [
        { prop: 'rateDate', label: '汇率日期' },
        { prop: 'currency', label: '币种' },
        { prop: 'rate', label: '汇率价格', format: 'number' },
      ],
    },
  ],
  dialogWidth: 520,
  operationWidth: 120,
  createDefaults: { createdBy: '蜡笔小新' },
}

function formatRate(value: number | null | undefined) {
  if (value === undefined || value === null || Number.isNaN(value)) return '-'
  return value.toLocaleString('zh-CN', { minimumFractionDigits: 4, maximumFractionDigits: 4 })
}

function showLog(row: ExchangeRate) {
  ElMessage.info(`「${row.currency} ${row.rateDate}」操作日志为原型预留入口`)
}
</script>
