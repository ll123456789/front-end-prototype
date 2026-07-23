<template>
  <div v-loading="loading">
    <div v-if="row" class="space-y-4">
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h1 class="text-lg font-semibold text-gray-900">采购对账</h1>
          <StatusBadge :type="statusType(row.docStatus)" :label="row.docStatus" />
        </div>
        <div class="flex items-center gap-2">
          <el-button v-if="editable && row.docStatus === '待对账'" type="primary" @click="confirmReconcile">
            确认对账
          </el-button>
          <el-button v-if="editable && row.docStatus === '待财务复核'" type="primary" @click="confirmReview">
            财务复核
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
            <el-form-item label="供应商名称">
              <el-select v-model="form.supplierName" :disabled="!editable" filterable class="!w-full">
                <el-option v-for="opt in supplierOptions" :key="opt" :label="opt" :value="opt" />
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
            <el-form-item label="币种">
              <el-input :model-value="form.currency" disabled />
            </el-form-item>
            <el-form-item label="联系人">
              <el-input :model-value="form.contact" disabled />
            </el-form-item>
            <el-form-item label="联系方式">
              <el-input :model-value="form.phone" disabled />
            </el-form-item>
            <el-form-item label="采购负责人" required>
              <el-select v-model="form.buyer" :disabled="!editable" filterable class="!w-full">
                <el-option v-for="opt in buyerOptions" :key="opt" :label="opt" :value="opt" />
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
          <!-- 入库信息 -->
          <el-tab-pane label="入库信息" name="inbound">
            <el-table
              :data="row.inbounds"
              size="small"
              border
              show-summary
              :summary-method="inboundSummary"
              :header-cell-style="{ background: '#f9fafb' }"
            >
              <el-table-column label="序号" width="60" align="center">
                <template #default="{ $index }">{{ $index + 1 }}</template>
              </el-table-column>
              <el-table-column prop="inboundNo" label="入库单号" width="140">
                <template #default="{ row: r }">
                  <span class="text-blue-600">{{ r.inboundNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="inboundDate" label="入库日期" width="110" />
              <el-table-column prop="warehouse" label="入库仓库" width="120" />
              <el-table-column prop="poNo" label="采购单号" width="140">
                <template #default="{ row: r }">
                  <span class="text-blue-600">{{ r.poNo }}</span>
                </template>
              </el-table-column>
              <el-table-column prop="poChangeNo" label="采购变更单号" width="140">
                <template #default="{ row: r }">
                  <span v-if="r.poChangeNo" class="text-blue-600">{{ r.poChangeNo }}</span>
                  <span v-else>—</span>
                </template>
              </el-table-column>
              <el-table-column prop="purchaseDate" label="采购日期" width="110" />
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
              <el-table-column prop="logisticsCode" label="物流编码" width="100" />
              <el-table-column prop="category" label="分类" width="100" />
              <el-table-column prop="brand" label="品牌" width="100" />
              <el-table-column prop="purchaseQty" label="采购数量" width="100" align="right" />
              <el-table-column prop="inboundQty" label="入库数量" width="100" align="right" />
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
                <template #default="{ row: r }">{{ formatMoney(r.taxAmount) }}</template>
              </el-table-column>
              <el-table-column prop="amountInclTax" label="总金额" width="120" align="right">
                <template #default="{ row: r }">{{ formatMoney(r.amountInclTax) }}</template>
              </el-table-column>
            </el-table>
            <el-empty v-if="!row.invoices.length" description="暂无发票信息" :image-size="64" class="py-6" />
          </el-tab-pane>

          <!-- 附件列表 -->
          <el-tab-pane label="附件列表" name="attachment">
            <div v-if="editable" class="mb-3 flex items-center gap-2">
              <el-button type="primary" size="small" @click="mockUploadAttachment">上传附件</el-button>
              <span class="text-xs text-gray-400">来源：入库单带出 / 本页上传</span>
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
import { purchaseReconcileApi } from '@/mock'
import { companies, suppliers, users } from '@/mock/data'
import type { PurchaseReconcile, PurchaseReconcileInvoiceLine } from '@/types'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const saving = ref(false)
const row = ref<PurchaseReconcile | null>(null)
const activeTab = ref('inbound')

const editable = computed(() => route.query.mode === 'edit' && row.value?.docStatus !== '已完成')

const form = reactive({
  billNo: '',
  purchaseEntity: '',
  supplierName: '',
  settlement: '',
  period: '',
  currency: 'CNY',
  contact: '',
  phone: '',
  buyer: '',
  remark: '',
})

const entityOptions = companies.slice(0, 8).map((c) => c.fullName)
const supplierOptions = suppliers.slice(0, 10).map((s) => s.fullName)
const buyerOptions = users.filter((u) => u.role === '采购').map((u) => u.realName)
if (!buyerOptions.length) buyerOptions.push('采购员1', '李云')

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

function fillForm(data: PurchaseReconcile) {
  form.billNo = data.billNo
  form.purchaseEntity = data.purchaseEntity
  form.supplierName = data.supplierName
  form.settlement = data.settlement
  form.period = data.period
  form.currency = data.currency
  form.contact = data.contact
  form.phone = data.phone
  form.buyer = data.buyer
  form.remark = data.remark ?? ''
}

function inboundSummary(param: { columns: any[]; data: PurchaseReconcile['inbounds'] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 0) return '合计'
    if (col.property === 'purchaseQty') return data.reduce((s, r) => s + r.purchaseQty, 0)
    if (col.property === 'inboundQty') return data.reduce((s, r) => s + r.inboundQty, 0)
    return ''
  })
}

/** 同一发票号的前三列合并 */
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
  const found = await purchaseReconcileApi.getById(Number(route.params.id))
  row.value = (found as PurchaseReconcile) ?? null
  if (found) {
    fillForm(found as PurchaseReconcile)
    setTabTitle(route.path, `采购对账 - ${(found as PurchaseReconcile).billNo}`)
  }
}

async function saveHeader() {
  if (!row.value) return
  saving.value = true
  try {
    await purchaseReconcileApi.update(row.value.id, {
      purchaseEntity: form.purchaseEntity,
      supplierName: form.supplierName,
      period: form.period,
      buyer: form.buyer,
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
  await purchaseReconcileApi.setDocStatus?.(row.value.id, '待上传发票')
  const billNo = row.value.billNo
  await purchaseReconcileApi.update(row.value.id, {
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '采购人员',
        action: '确认对账',
        detail: `对账单号【${billNo}】确认对账, 单据状态为【待上传发票】`,
      },
    ],
  } as any)
  ElMessage.success('已确认对账，流转至待上传发票')
  await reload()
}

async function confirmReview() {
  if (!row.value) return
  const invoiceTotal = row.value.invoices.reduce((s, r) => s + r.amountInclTax, 0)
  if (Math.abs(invoiceTotal - row.value.reconcileAmount) > 0.01) {
    ElMessage.error('发票总金额与对账金额不一致，无法复核')
    return
  }
  await purchaseReconcileApi.setDocStatus?.(row.value.id, '已完成')
  const billNo = row.value.billNo
  await purchaseReconcileApi.update(row.value.id, {
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '财务人员',
        action: '财务复核',
        detail: `对账单号【${billNo}】财务复核, 单据状态为【已完成】`,
      },
    ],
  } as any)
  ElMessage.success('财务复核通过，单据已完成')
  await reload()
}

async function mockUploadInvoice() {
  if (!row.value) return
  const amount = row.value.reconcileAmount
  const excl = Number((amount / 1.06).toFixed(2))
  const tax = Number((amount - excl).toFixed(2))
  const invoiceNo = `No.${Date.now().toString().slice(-8)}`
  const lines = [
    {
      invoiceNo,
      buyerEntity: row.value.purchaseEntity,
      sellerEntity: row.value.supplierName,
      itemName: '商品服务',
      unitPrice: excl,
      qty: 1,
      amountExclTax: excl,
      taxRate: 6,
      taxAmount: tax,
      amountInclTax: amount,
    },
  ]
  await purchaseReconcileApi.setDocStatus?.(row.value.id, '待财务复核')
  await purchaseReconcileApi.update(row.value.id, {
    invoiceNo,
    invoices: lines,
    logs: [
      ...row.value.logs,
      {
        operatedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '供应商协同端',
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

async function mockUploadAttachment() {
  if (!row.value) return
  await purchaseReconcileApi.update(row.value.id, {
    attachments: [
      ...row.value.attachments,
      {
        type: '其他',
        name: `本页上传附件${row.value.attachments.length + 1}`,
        uploadedAt: new Date().toISOString().slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: '采购人员',
      },
    ],
  } as any)
  ElMessage.success('附件已上传')
  await reload()
}

function closePage() {
  const next = removeTab(route.path)
  router.push(next ?? '/purchase/reconcile')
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
