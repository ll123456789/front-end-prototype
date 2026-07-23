<template>
  <div v-loading="loading">
    <div v-if="row" class="space-y-4">
      <!-- 标题 + 状态 + 操作 -->
      <div class="flex items-center justify-between">
        <div class="flex items-center gap-3">
          <h1 class="text-lg font-semibold text-gray-900">
            补货需求单号 <span class="font-mono">{{ row.billNo }}</span>
          </h1>
          <StatusBadge :type="statusType(row.docStatus)" :label="row.docStatus" />
        </div>
        <div class="flex items-center gap-2">
          <el-button v-if="canSubmit" type="primary" :loading="actioning" @click="onSubmit">提交</el-button>
          <el-button v-if="canApprove" type="primary" :loading="actioning" @click="onApprove">审批通过</el-button>
          <el-button v-if="canReject" type="danger" plain :loading="actioning" @click="onReject">退回</el-button>
          <el-button v-if="canCancel" type="danger" plain :loading="actioning" @click="onVoid">作废</el-button>
          <el-button v-if="canEdit" @click="onEdit">编辑</el-button>
          <el-button v-if="canDelete" type="danger" plain @click="onDelete">删除</el-button>
          <el-button @click="onClose">关闭</el-button>
        </div>
      </div>

      <!-- 流程步骤条 -->
      <div class="bg-white rounded-lg border border-gray-200 px-6 py-5">
        <div class="flex items-start">
          <div
            v-for="(step, idx) in steps"
            :key="step.key"
            class="flex-1 flex items-start relative"
            :class="idx === steps.length - 1 ? '' : ''"
          >
            <div class="flex flex-col items-center min-w-[80px]">
              <div
                class="w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors"
                :class="
                  step.state === 'done'
                    ? 'bg-emerald-500 text-white'
                    : step.state === 'current'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-400'
                "
              >
                <el-icon v-if="step.state === 'done'" :size="16"><Check /></el-icon>
                <span v-else>{{ idx + 1 }}</span>
              </div>
              <div class="mt-2 text-[13px] font-medium text-gray-700">{{ step.title }}</div>
              <div v-if="step.operator" class="mt-1 text-xs text-gray-400 leading-tight text-center">
                {{ step.operator }}
              </div>
              <div v-if="step.time" class="mt-0.5 text-xs text-gray-400 leading-tight text-center">
                {{ step.time }}
              </div>
            </div>
            <div
              v-if="idx < steps.length - 1"
              class="flex-1 h-px mt-4 mx-2"
              :class="step.state === 'done' ? 'bg-emerald-500' : 'bg-gray-200'"
            />
          </div>
        </div>
      </div>

      <!-- 单据信息 -->
      <div class="bg-white rounded-lg border border-gray-200 p-5">
        <h4 class="detail-section-title">单据信息</h4>
        <el-descriptions :column="3" border size="small" class="mt-3">
          <el-descriptions-item label="申请理由">{{ row.applyReason }}</el-descriptions-item>
          <el-descriptions-item label="单据负责人">
            <el-input v-if="editingRemark" v-model="editForm.docOwner" size="small" class="!w-32" />
            <span v-else>{{ row.docOwner }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="创建人">{{ row.createdBy }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ formatDate(row.createdAt) }}</el-descriptions-item>
          <el-descriptions-item label="采购单号">
            <span v-if="row.relatedPoNo" class="text-blue-600 cursor-pointer hover:underline">{{ row.relatedPoNo }}</span>
            <span v-else>—</span>
          </el-descriptions-item>
          <el-descriptions-item label="单据负责人(单据)">{{ row.docOwner }}</el-descriptions-item>
          <el-descriptions-item label="单据备注" :span="3">
            <div class="flex items-center gap-2">
              <el-input v-if="editingRemark" v-model="editForm.remark" size="small" placeholder="请输入备注" />
              <span v-else-if="row.remark">{{ row.remark }}</span>
              <span v-else class="text-gray-400">—</span>
              <el-icon
                v-if="canEdit && !editingRemark"
                :size="14"
                class="text-gray-400 cursor-pointer hover:text-blue-500"
                @click="startEditRemark"
              >
                <Edit />
              </el-icon>
              <template v-if="editingRemark">
                <el-button size="small" type="primary" :loading="savingRemark" @click="saveRemark">保存</el-button>
                <el-button size="small" @click="editingRemark = false">取消</el-button>
              </template>
            </div>
          </el-descriptions-item>
          <el-descriptions-item label="附件" :span="3">
            <div v-if="row.attachments.length" class="flex flex-wrap items-center gap-2">
              <span
                v-for="(a, i) in row.attachments"
                :key="i"
                class="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-gray-50 border border-gray-200 text-xs text-gray-700 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                @click="ElMessage.info(`查看「${a.name}」（原型预留）`)"
              >
                <el-icon :size="13"><Document /></el-icon>
                <span class="max-w-[180px] truncate">{{ a.name }}</span>
              </span>
              <el-button v-if="canEdit" size="small" :icon="Upload" plain @click="mockUploadAttachment">上传附件</el-button>
            </div>
            <div v-else class="text-gray-400 text-xs">暂无附件</div>
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- Tabs -->
      <div class="bg-white rounded-lg border border-gray-200 px-5 pb-5">
        <el-tabs v-model="activeTab">
          <!-- 全部商品 -->
          <el-tab-pane label="全部商品" name="items">
            <div class="overflow-x-auto">
              <el-table
                :data="row.items"
                size="small"
                :header-cell-style="{ background: '#f9fafb' }"
                show-summary
                :summary-method="summaryMethod"
                style="min-width: 1200px"
              >
                <el-table-column label="序号" width="60" align="center">
                  <template #default="{ $index }">{{ $index + 1 }}</template>
                </el-table-column>
                <el-table-column label="图片" width="64" align="center">
                  <template #default>
                    <div class="w-10 h-10 mx-auto rounded-md bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-300 overflow-hidden">
                      <el-icon :size="18"><Picture /></el-icon>
                    </div>
                  </template>
                </el-table-column>
                <el-table-column label="SKU/中文品名" min-width="160">
                  <template #default="{ row: r }">
                    <div class="text-blue-600 leading-tight">{{ r.sku }}</div>
                    <div class="text-gray-500 text-[12px] leading-tight">{{ r.skuName }}</div>
                  </template>
                </el-table-column>
                <el-table-column label="SPU/中文款名" min-width="140">
                  <template #default="{ row: r }">
                    <div class="text-blue-600 leading-tight">{{ r.spu }}</div>
                    <div class="text-gray-500 text-[12px] leading-tight">{{ r.spuName }}</div>
                  </template>
                </el-table-column>
                <el-table-column prop="materialCode" label="物料编码" width="120" />
                <el-table-column prop="category" label="分类" width="100" />
                <el-table-column prop="brand" label="品牌" width="100" />
                <el-table-column prop="applyQty" label="申请补货量" width="100" align="right" />
                <el-table-column prop="purchasedQty" label="已采购量" width="100" align="right" />
                <el-table-column prop="boxQty" label="单箱数量" width="90" align="right" />
                <el-table-column prop="boxCount" label="箱数" width="80" align="right" />
                <el-table-column prop="expectedDeliveryDate" label="期望交货时间" width="120" />
                <el-table-column prop="buyer" label="采购负责人" width="100" />
                <el-table-column prop="relatedPo" label="关联采购订单" width="160">
                  <template #default="{ row: r }">
                    <span v-if="r.relatedPo" class="text-blue-600 cursor-pointer hover:underline">{{ r.relatedPo }}</span>
                    <span v-else>—</span>
                  </template>
                </el-table-column>
                <el-table-column label="产品备注" min-width="120" show-overflow-tooltip>
                  <template #default="{ row: r }">
                    {{ r.productRemark || '—' }}
                  </template>
                </el-table-column>
                <el-table-column label="标签资料" width="80" align="center">
                  <template #default="{ row: r }">
                    <el-icon v-if="r.tagInfo" :size="18" class="text-blue-500 cursor-pointer hover:text-blue-700" @click="ElMessage.info(`查看标签资料：${r.tagInfo}（原型预留）`)">
                      <Document />
                    </el-icon>
                    <span v-else>—</span>
                  </template>
                </el-table-column>
              </el-table>
            </div>
          </el-tab-pane>

          <!-- 操作日志 -->
          <el-tab-pane label="操作日志" name="logs">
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
    <el-empty v-else-if="!loading" description="补货需求单不存在或已被删除" />
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  Check,
  Document,
  Edit,
  Picture,
  Upload,
} from '@element-plus/icons-vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import StatusBadge from '@/components/StatusBadge.vue'
import { purchaseRequisitionApi } from '@/mock'
import { purchaseRequisitions } from '@/mock/data'
import type { PurchaseRequisition, PurchaseRequisitionItem, PurchaseRequisitionStatus } from '@/types'
import { removeTab, setTabTitle } from '@/layout/tabs'

const route = useRoute()
const router = useRouter()
const loading = ref(true)
const actioning = ref(false)
const savingRemark = ref(false)
const editingRemark = ref(false)
const row = ref<PurchaseRequisition | null>(null)
const activeTab = ref<'items' | 'logs'>('items')

const editForm = reactive({ remark: '', docOwner: '' })

function statusType(status: string) {
  switch (status) {
    case '草稿':
      return 'warning' as const
    case '待审批':
      return 'primary' as const
    case '待采购':
      return 'info' as const
    case '采购中':
      return 'primary' as const
    case '已完成':
      return 'success' as const
    case '已退回':
      return 'danger' as const
    case '已作废':
      return 'info' as const
    default:
      return 'info' as const
  }
}

function formatDate(iso: string) {
  if (!iso) return '—'
  return iso.slice(0, 16).replace('T', ' ')
}

/** 从操作日志推断每个步骤的状态 */
interface StepView {
  key: string
  title: string
  state: 'done' | 'current' | 'pending'
  operator?: string
  time?: string
}

const steps = computed<StepView[]>(() => {
  if (!row.value) return []
  const logs = row.value.logs
  const find = (kw: string) => logs.find((l) => l.action.includes(kw))
  const createLog = find('创建')
  const submitLog = find('提交')
  const approveLog = find('审批通过')
  const generateLog = find('生成采购订单')
  const finishLog = find('完成采购')

  const s = row.value.docStatus
  // 默认步骤状态
  const step = (key: string, title: string, log?: typeof logs[number]): StepView => ({
    key,
    title,
    state: log ? 'done' : 'pending',
    operator: log?.operator,
    time: log?.operatedAt?.slice(0, 16),
  })

  // 已完成：全部完成；采购中：1-3 完成；待采购：1-2 完成；待审批：1 完成；草稿/已退回/已作废：仅创建
  const s1 = step('create', '创建', createLog)
  const s2 = step('submit', '提交', submitLog)
  const s3 = step('approve', '审批', approveLog)
  const s4 = step('generate', '生成采购订单', generateLog)
  const s5 = step('finish', '已完成', finishLog)

  if (s === '草稿' || s === '已退回' || s === '已作废') {
    // 第二步退回时不显示「提交」为已完成
    if (s === '已退回' && submitLog) {
      s2.state = 'done'
      s3.title = '退回'
      s3.state = 'done'
      s3.operator = logs.find((l) => l.action.includes('退回'))?.operator
      s3.time = logs.find((l) => l.action.includes('退回'))?.operatedAt?.slice(0, 16)
    }
    if (s === '已作废') {
      s1.state = 'done'
      s2.state = 'done'
      s3.state = 'done'
      s4.state = 'done'
      s5.state = 'done'
      s5.title = '已作废'
    }
  } else if (s === '待审批') {
    s2.state = 'current'
  } else if (s === '待采购') {
    s3.state = 'current'
  } else if (s === '采购中') {
    s4.state = 'current'
  } else if (s === '已完成') {
    // all done
  }
  return [s1, s2, s3, s4, s5]
})

const canEdit = computed(() => {
  const s = row.value?.docStatus
  return s === '草稿' || s === '已退回'
})
const canDelete = computed(() => {
  const s = row.value?.docStatus
  return s === '草稿' || s === '已退回' || s === '已作废'
})
const canSubmit = computed(() => {
  const s = row.value?.docStatus
  return s === '草稿' || s === '已退回'
})
const canApprove = computed(() => row.value?.docStatus === '待审批')
const canReject = computed(() => row.value?.docStatus === '待审批')
const canCancel = computed(() => {
  const s = row.value?.docStatus
  return s !== '已完成' && s !== '已作废'
})

function summaryMethod(param: { columns: any[]; data: PurchaseRequisitionItem[] }) {
  const { columns, data } = param
  return columns.map((col, index) => {
    if (index === 1) return '合计'
    if (col.property === 'applyQty') return data.reduce((s, r) => s + r.applyQty, 0)
    if (col.property === 'purchasedQty') return data.reduce((s, r) => s + r.purchasedQty, 0)
    if (col.property === 'boxCount') return data.reduce((s, r) => s + r.boxCount, 0)
    return ''
  })
}

async function reload() {
  loading.value = true
  try {
    const found = await purchaseRequisitionApi.getById(Number(route.params.id))
    row.value = (found as PurchaseRequisition) ?? null
    if (found) {
      setTabTitle(route.path, `补货需求单 - ${(found as PurchaseRequisition).billNo}`)
    }
  } finally {
    loading.value = false
  }
}

function startEditRemark() {
  if (!row.value) return
  editForm.remark = row.value.remark ?? ''
  editForm.docOwner = row.value.docOwner
  editingRemark.value = true
}

async function saveRemark() {
  if (!row.value) return
  savingRemark.value = true
  try {
    await purchaseRequisitionApi.update(row.value.id, {
      remark: editForm.remark,
      docOwner: editForm.docOwner,
    } as any)
    ElMessage.success('已保存')
    editingRemark.value = false
    await reload()
  } finally {
    savingRemark.value = false
  }
}

async function mockUploadAttachment() {
  if (!row.value) return
  const now = new Date().toISOString()
  await purchaseRequisitionApi.update(row.value.id, {
    attachments: [
      ...row.value.attachments,
      {
        name: `补充附件${row.value.attachments.length + 1}.xlsx`,
        size: '120 KB',
        uploadedAt: now.slice(0, 19).replace('T', ' '),
        operator: row.value.docOwner,
      },
    ],
  } as any)
  ElMessage.success('附件已上传')
  await reload()
}

async function pushLog(action: string, detail: string) {
  if (!row.value) return
  const now = new Date().toISOString()
  await purchaseRequisitionApi.update(row.value.id, {
    logs: [
      ...row.value.logs,
      {
        operatedAt: now.slice(0, 19).replace('T', ' '),
        terminal: '业务系统',
        operator: row.value.docOwner || '系统用户',
        action,
        detail,
      },
    ],
  } as any)
}

async function onSubmit() {
  if (!row.value) return
  actioning.value = true
  try {
    await purchaseRequisitionApi.setDocStatus?.(row.value.id, '待审批')
    await pushLog('提交', `补货需求单号【${row.value.billNo}】提交, 单据状态为【待审批】`)
    ElMessage.success('已提交，流转至「待审批」')
    await reload()
  } finally {
    actioning.value = false
  }
}

async function onApprove() {
  if (!row.value) return
  actioning.value = true
  try {
    await purchaseRequisitionApi.setDocStatus?.(row.value.id, '待采购')
    await pushLog('审批通过', `补货需求单号【${row.value.billNo}】审批通过, 单据状态为【待采购】`)
    ElMessage.success('已审批通过，流转至「待采购」')
    await reload()
  } finally {
    actioning.value = false
  }
}

async function onReject() {
  if (!row.value) return
  try {
    await ElMessageBox.confirm('确定退回该补货需求单吗？退回后将变为「已退回」状态，提交人可修改后再次提交。', '退回确认', {
      type: 'warning',
    })
  } catch {
    return
  }
  actioning.value = true
  try {
    await purchaseRequisitionApi.setDocStatus?.(row.value.id, '已退回')
    await pushLog('退回', `补货需求单号【${row.value.billNo}】审批退回, 单据状态为【已退回】`)
    ElMessage.success('已退回')
    await reload()
  } finally {
    actioning.value = false
  }
}

async function onVoid() {
  if (!row.value) return
  try {
    await ElMessageBox.confirm('确定作废该补货需求单吗？作废后将无法恢复。', '作废确认', {
      type: 'warning',
      confirmButtonText: '确认作废',
    })
  } catch {
    return
  }
  actioning.value = true
  try {
    await purchaseRequisitionApi.setDocStatus?.(row.value.id, '已作废')
    await pushLog('作废', `补货需求单号【${row.value.billNo}】作废`)
    ElMessage.success('已作废')
    await reload()
  } finally {
    actioning.value = false
  }
}

async function onDelete() {
  if (!row.value) return
  try {
    await ElMessageBox.confirm(
      `确定删除补货需求单「${row.value.billNo}」吗？删除后不可恢复。`,
      '删除确认',
      { type: 'warning', confirmButtonText: '确认删除' },
    )
  } catch {
    return
  }
  actioning.value = true
  try {
    await purchaseRequisitionApi.remove(row.value.id)
    ElMessage.success('已删除')
    onClose()
  } finally {
    actioning.value = false
  }
}

function onEdit() {
  if (!row.value) return
  router.push(`/plan/purchase-requisition/${row.value.id}/edit`)
}

function onClose() {
  const next = removeTab(route.path)
  router.push(next ?? '/plan/purchase-requisition')
}

onMounted(reload)
</script>

<style scoped>
.detail-section-title {
  @apply text-sm font-semibold text-gray-800 mb-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
</style>