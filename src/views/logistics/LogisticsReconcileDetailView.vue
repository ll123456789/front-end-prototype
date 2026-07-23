<template>
  <div v-loading="loading">
    <div v-if="row" class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h1 class="text-lg font-semibold text-gray-900">物流对账</h1>
          <StatusBadge :type="statusType(row.docStatus)" :label="row.docStatus" />
        </div>
        <div class="flex items-center gap-2">
          <el-button v-if="editable && row.docStatus === '待对账'" type="primary" @click="confirmReconcile">
            确认对账
          </el-button>
          <el-button v-if="editable && row.docStatus === '待财务复核'" type="primary" @click="confirmWriteOff">
            核销完成
          </el-button>
          <el-button v-if="editable" type="primary" :loading="saving" @click="saveHeader">保存</el-button>
          <el-button @click="closePage">关闭</el-button>
        </div>
      </div>

      <!-- 单据信息 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <h4 class="detail-section-title">单据信息</h4>
        <el-form :model="form" label-width="100px" label-position="right" class="mt-3">
          <div class="grid grid-cols-3 gap-x-4">
            <el-form-item label="对账单号">
              <el-input :model-value="form.billNo" disabled />
            </el-form-item>
            <el-form-item label="采购主体">
              <el-select v-model="form.purchaseEntity" :disabled="!editable" filterable class="!w-full">
                <el-option v-for="opt in entityOptions" :key="opt" :label="opt" :value="opt" />
              </el-select>
            </el-form-item>
            <el-form-item label="物流商名称">
              <el-select v-model="form.logisticsProvider" :disabled="!editable" filterable class="!w-full">
                <el-option v-for="opt in providerOptions" :key="opt" :label="opt" :value="opt" />
              </el-select>
            </el-form-item>
            <el-form-item label="结算方式">
              <el-input :model-value="form.settlement" disabled />
            </el-form-item>
            <el-form-item label="对账周期" required>
              <el-date-picker
                v-model="form.period"
                type="month"
                value-format="YYYY-MM"
                :disabled="!editable"
                placeholder="默认当月"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="结算汇率">
              <el-input-number
                v-model="form.exchangeRate"
                :min="0"
                :precision="2"
                :step="0.01"
                :disabled="!editable"
                controls-position="right"
                class="!w-full"
              />
            </el-form-item>
            <el-form-item label="联系人">
              <el-input :model-value="form.contact" disabled />
            </el-form-item>
            <el-form-item label="联系方式">
              <el-input :model-value="form.phone" disabled />
            </el-form-item>
            <el-form-item label="物流负责人" required>
              <el-select v-model="form.logisticsOwner" :disabled="!editable" filterable class="!w-full">
                <el-option v-for="opt in ownerOptions" :key="opt" :label="opt" :value="opt" />
              </el-select>
            </el-form-item>
            <el-form-item label="备注" class="col-span-3">
              <el-input v-model="form.remark" :disabled="!editable" placeholder="请输入" />
            </el-form-item>
          </div>
        </el-form>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-lg border border-gray-200 px-5 pb-5">
        <el-tabs v-model="activeTab">
          <!-- 费用信息 -->
          <el-tab-pane label="费用信息" name="fee">
            <el-table
              :data="row.fees"
              size="small"
              border
              show-summary
              :summary-method="feeSummary"
              :header-cell-style="{ background: '#f9fafb' }"
              class="w-full"
            >
              <el-table-column prop="shipDate" label="发货日期" width="110" />
              <el-table-column prop="outboundNo" label="出库单号" width="140">
                <template #default="{ row: r }">
                  <span class="text-blue-600">{{ r.outboundNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="shipmentCode" label="货件编码" width="140" />
              <el-table-column prop="trackingNo" label="物流单号" width="120" />
              <el-table-column prop="customsNo" label="报关单号" width="140" />
              <el-table-column prop="channel" label="物流渠道" min-width="180" show-overflow-tooltip />
              <el-table-column prop="plan" label="物流方案" min-width="180" show-overflow-tooltip />
              <el-table-column prop="origin" label="发货地" width="80" />
              <el-table-column prop="destination" label="目的地" width="80" />
              <el-table-column label="SKU/中文品名" min-width="160">
                <template #default="{ row: r }">
                  <span class="text-blue-600">{{ r.sku }} {{ r.skuName }}</span>
                </template>
              </el-table-column>
              <el-table-column label="SPU/中文款名" min-width="140">
                <template #default="{ row: r }">
                  <span class="text-blue-600">{{ r.spu }} {{ r.spuName }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="qty" label="商品数量" width="100" align="right" />
              <el-table-column prop="boxCount" label="箱数" width="80" align="right" />
              <el-table-column prop="billingMethod" label="计费方式" width="100" />
              <el-table-column prop="actualWeight" label="实重" width="100" align="right">
                <template #default="{ row: r }">{{ r.actualWeight.toFixed(2) }} KG</template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <!-- 发票信息 -->
          <el-tab-pane label="发票信息" name="invoice">
            <div v-if="editable && row.docStatus === '待上传发票'" class="mb-3">
              <el-button type="primary" size="small" @click="mockUploadInvoice">上传发票</el-button>
            </div>
            <el-table
              :data="row.invoices"
              size="small"
              border
              :span-method="invoiceSpanMethod"
              show-summary
              :summary-method="invoiceSummary"
              :header-cell-style="{ background: '#f9fafb' }"
            >
              <el-table-column prop="invoiceNo" label="发票号码" width="140" />
              <el-table-column prop="buyerEntity" label="购买主体" min-width="150" show-overflow-tooltip />
              <el-table-column prop="sellerEntity" label="销售方主体" min-width="150" show-overflow-tooltip />
              <el-table-column prop="itemName" label="项目名称" width="120" />
              <el-table-column prop="unitPrice" label="单价" width="110" align="right">
                <template #default="{ row: r }">{{ formatMoney(r.unitPrice) }}</template>
              </el-table-column>
              <el-table-column prop="qty" label="数量" width="80" align="right" />
              <el-table-column prop="amountExclTax" label="未税金额" width="120" align="right">
                <template #default="{ row: r }">{{ formatMoney(r.amountExclTax) }}</template>
              </el-table-column>
              <el-table-column prop="taxRate" label="税率" width="80" align="right">
                <template #default="{ row: r }">{{ r.taxRate }}%</template>
              </el-table-column>
              <el-table-column prop="taxAmount" label="税额" width="110" align="right">
                <template #default="{ row: r }">
                  <el-input-number
                    v-if="editable && row.docStatus === '待财务复核'"
                    v-model="r.taxAmount"
                    :min="0"
                    :precision="2"
                    controls-position="right"
                    size="small"
                    class="!w-full"
                  />
                  <span v-else>{{ formatMoney(r.taxAmount) }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="amountInclTax" label="总金额" width="120" align="right">
                <template #default="{ row: r }">{{ formatMoney(r.amountInclTax) }}</template>
              </el-table-column>
            </el-table>
            <el-empty v-if="!row.invoices.length" description="暂无发票信息" :image-size="64" class="py-6" />
            <div v-if="editable && row.docStatus === '待财务复核'" class="flex justify-center mt-4">
              <el-button type="primary" @click="submitInvoice">提交</el-button>
            </div>
          </el-tab-pane>

          <!-- 附件列表 -->
          <el-tab-pane label="附件列表" name="attachment">
            <div v-if="editable" class="mb-3 flex items-center gap-2">
              <el-button type="primary" size="small" @click="mockUploadAttachment">上传附件</el-button>
              <span class="text-xs text-amber-600 bg-amber-50 px-2 py-1 rounded">
                附件来源：物流运单&amp;报关单默认带出 / 本页上传
              </span>
            </div>
            <el-table
              :data="row.attachments"
              size="small"
              border
              :header-cell-style="{ background: '#f9fafb' }"
            >
              <el-table-column prop="type" label="附件类型" width="140" align="center" />
              <el-table-column prop="name" label="附件名称" min-width="160" align="center" />
              <el-table-column prop="uploadedAt" label="上传时间" width="170" align="center" />
              <el-table-column prop="terminal" label="操作端" width="140" align="center" />
              <el-table-column prop="operator" label="操作人" width="120" align="center" />
              <el-table-column label="操作" width="120" align="center">
                <template #default="{ row: r }">
                  <span class="op-btn" @click="ElMessage.info(`查看「${r.name}」（原型预留）`)">查看</span>
                  <span class="op-btn" @click="ElMessage.success(`开始下载「${r.name}」`)">下载</span>
                </template>
              </el-table-column>
            </el-table>
          </el-tab-pane>

          <!-- 操作日志 -->
          <el-tab-pane label="操作日志" name="log">
            <el-table
              :data="row.logs"
              size="small"
              border
              :header-cell-style="{ background: '#f9fafb' }"
            >
              <el-table-column prop="operatedAt" label="操作时间" width="170" />
              <el-table-column prop="terminal" label="操作端" width="140" />
              <el-table-column prop="operator" label="操作人" width="120" />
              <el-table-column prop="action" label="操作类型" width="120" />
              <el-table-column prop="detail" label="详情" min-width="280" />
            </el-table>
          </el-tab-pane>
        </el-tabs>
      </div>
    </div>
    <el-empty v-else-if="!loading" description="对账单不存在或已被删除" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import StatusBadge from '@/components/StatusBadge.vue'
import { logisticsReconcileApi } from '@/mock'
import { companies, logisticsReconciles, users } from '@/mock/data'
import type { LogisticsReconcile, PurchaseReconcileInvoiceLine } from '@/types'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const saving = ref(false)
const row = ref<LogisticsReconcile | null>(null)
const activeTab = ref('fee')

const editable = computed(() => route.query.mode === 'edit' && row.value?.docStatus !== '已完成')

const form = reactive({
  billNo: '',
  purchaseEntity: '',
  logisticsProvider: '',
  settlement: '',
  period: '',
  exchangeRate: 7.1,
  contact: '',
  phone: '',
  logisticsOwner: '',
  remark: '',
})

const entityOptions = companies.slice(0, 8).map((c) => c.fullName)
const providerOptions = [...new Set(logisticsReconciles.map((r) => r.logisticsProvider))]
const ownerOptions = users.filter((u) => u.role === '物流').map((u) => u.realName)
if (!ownerOptions.length) ownerOptions.push('物流员1', '邓超', '吴磊')

function statusType(status: string) {
  switch (status) {
    case '待对账':
      return 'danger' as const
    case '待上传发票':
      return 'primary' as const
    case '待财务复核':
      return 'warning' as const
    case '已完成':
      return 'success' as const
    default:
      return 'info' as const
  }
}

function formatMoney(value: number) {
  return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

function fillForm(data: LogisticsReconcile) {
  form.billNo = data.billNo
  form.purchaseEntity = data.purchaseEntity
  form.logisticsProvider = data.logisticsProvider
  form.settlement = data.settlement
  form.period = data.period
  form.exchangeRate = data.exchangeRate
  form.contact = data.contact
  form.phone = data.phone
  form.logisticsOwner = data.logisticsOwner
  form.remark = data.remark ?? ''
}

function feeSummary(param: { columns: any[]; data: LogisticsReconcile['fees'] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 0) return '合计：'
    if (col.property === 'qty') return data.reduce((s, r) => s + r.qty, 0)
    if (col.property === 'boxCount') return data.reduce((s, r) => s + r.boxCount, 0)
    if (col.property === 'actualWeight') {
      return `${data.reduce((s, r) => s + r.actualWeight, 0).toFixed(2)} KG`
    }
    return ''
  })
}

function invoiceSpanMethod(param: {
  row: PurchaseReconcileInvoiceLine
  column: any
  rowIndex: number
  columnIndex: number
}) {
  const { row: line, columnIndex, rowIndex } = param
  if (columnIndex > 2) return { rowspan: 1, colspan: 1 }
  const list = row.value?.invoices ?? []
  const prev = list[rowIndex - 1]
  if (prev && prev.invoiceNo === line.invoiceNo) return { rowspan: 0, colspan: 0 }
  let span = 1
  for (let i = rowIndex + 1; i < list.length; i++) {
    if (list[i].invoiceNo === line.invoiceNo) span++
    else break
  }
  return { rowspan: span, colspan: 1 }
}

function invoiceSummary(param: { columns: any[]; data: PurchaseReconcileInvoiceLine[] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 0) return '合计：'
    if (col.property === 'amountExclTax') {
      return formatMoney(data.reduce((s, r) => s + r.amountExclTax, 0))
    }
    if (col.property === 'taxAmount') {
      return formatMoney(data.reduce((s, r) => s + r.taxAmount, 0))
    }
    if (col.property === 'amountInclTax') {
      return formatMoney(data.reduce((s, r) => s + r.amountInclTax, 0))
    }
    return ''
  })
}

async function reload() {
  const found = await logisticsReconcileApi.getById(Number(route.params.id))
  row.value = (found as LogisticsReconcile) ?? null
  if (found) {
    fillForm(found as LogisticsReconcile)
    setTabTitle(route.path, `物流对账 - ${(found as LogisticsReconcile).billNo}`)
  }
}

async function saveHeader() {
  if (!row.value) return
  saving.value = true
  try {
    await logisticsReconcileApi.update(row.value.id, {
      purchaseEntity: form.purchaseEntity,
      logisticsProvider: form.logisticsProvider,
      period: form.period,
      exchangeRate: form.exchangeRate,
      logisticsOwner: form.logisticsOwner,
      remark: form.remark,
    })
    ElMessage.success('保存成功')
    await reload()
  } finally {
    saving.value = false
  }
}

async function confirmReconcile() {
  if (!row.value) return
  if (row.value.surcharge > 0 && !row.value.attachments.some((a) => a.type === '附加费说明')) {
    ElMessage.warning('存在附加费，请上传附件或填写备注后再确认对账')
    activeTab.value = 'attachment'
    return
  }
  await logisticsReconcileApi.setDocStatus?.(row.value.id, '待上传发票')
  const billNo = row.value.billNo
  await logisticsReconcileApi.update(row.value.id, {
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '物流人员',
        action: '确认对账',
        detail: `对账单号【${billNo}】确认对账, 单据状态为【待上传发票】`,
      },
    ],
  } as any)
  ElMessage.success('已确认对账，流转至待上传发票')
  await reload()
}

async function confirmWriteOff() {
  if (!row.value) return
  const invoiceTotal = row.value.invoices.reduce((s, r) => s + r.amountInclTax, 0)
  if (Math.abs(invoiceTotal - row.value.totalAmount) > 0.01) {
    ElMessage.error('发票总金额与对账总费用不一致，无法核销')
    activeTab.value = 'invoice'
    return
  }
  await logisticsReconcileApi.setDocStatus?.(row.value.id, '已完成')
  const billNo = row.value.billNo
  await logisticsReconcileApi.update(row.value.id, {
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '财务人员',
        action: '核销完成',
        detail: `对账单号【${billNo}】核销完成, 单据状态为【已完成】`,
      },
    ],
  } as any)
  ElMessage.success('核销完成')
  await reload()
}

async function mockUploadInvoice() {
  if (!row.value) return
  const freight = row.value.freight
  const customsFee = row.value.customsFee
  const freightExcl = Number((freight / 1.06).toFixed(2))
  const freightTax = Number((freight - freightExcl).toFixed(2))
  const customsExcl = Number((customsFee / 1.06).toFixed(2))
  const customsTax = Number((customsFee - customsExcl).toFixed(2))
  const invoiceNo = `No.${Date.now().toString().slice(-8)}`
  const provider = row.value.logisticsProvider.replace(/物流商$/, '')
  const lines = [
    {
      invoiceNo,
      buyerEntity: row.value.purchaseEntity,
      sellerEntity: `${provider}抬头1`,
      itemName: '运输服务',
      unitPrice: freightExcl,
      qty: 1,
      amountExclTax: freightExcl,
      taxRate: 6,
      taxAmount: freightTax,
      amountInclTax: freight,
    },
    {
      invoiceNo,
      buyerEntity: row.value.purchaseEntity,
      sellerEntity: `${provider}抬头1`,
      itemName: '报关费',
      unitPrice: customsExcl,
      qty: 1,
      amountExclTax: customsExcl,
      taxRate: 6,
      taxAmount: customsTax,
      amountInclTax: customsFee,
    },
  ]
  await logisticsReconcileApi.setDocStatus?.(row.value.id, '待财务复核')
  await logisticsReconcileApi.update(row.value.id, {
    invoiceNo,
    invoices: lines,
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '物流协同端',
        operator: '联系人1',
        action: '上传发票',
        detail: `对账单号【${row.value.billNo}】上传发票, 单据状态为【待财务复核】`,
      },
    ],
  } as any)
  ElMessage.success('发票已上传，流转至待财务复核')
  activeTab.value = 'invoice'
  await reload()
}

async function submitInvoice() {
  if (!row.value) return
  const invoiceTotal = row.value.invoices.reduce((s, r) => s + r.amountInclTax, 0)
  if (Math.abs(invoiceTotal - row.value.totalAmount) > 0.01) {
    ElMessage.error(`发票总金额 ${formatMoney(invoiceTotal)} 与对账总费用 ${formatMoney(row.value.totalAmount)} 不一致`)
    return
  }
  ElMessage.success('发票信息已提交')
}

async function mockUploadAttachment() {
  if (!row.value) return
  await logisticsReconcileApi.update(row.value.id, {
    attachments: [
      ...row.value.attachments,
      {
        type: '其他',
        name: `本页上传附件${row.value.attachments.length + 1}`,
        uploadedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '物流人员',
      },
    ],
  } as any)
  ElMessage.success('附件已上传')
  await reload()
}

function closePage() {
  const next = removeTab(route.path)
  router.push(next ?? '/logistics/reconcile')
}

onMounted(async () => {
  await reload()
  loading.value = false
})
</script>

<style scoped>
.detail-section-title {
  @apply text-sm font-semibold text-gray-800 mb-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
</style>
