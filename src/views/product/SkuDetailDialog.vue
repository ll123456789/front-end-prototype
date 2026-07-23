<template>
  <el-dialog
    :model-value="modelValue"
    title="SKU详情"
    width="1240px"
    top="4vh"
    :close-on-click-modal="false"
    destroy-on-close
    class="sku-detail-dialog"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div v-if="row" class="border border-gray-200 rounded-md">
      <!-- 头部：产品图片 + 关键识别字段 -->
      <div class="flex items-start gap-6 px-5 pt-5 pb-2">
        <div class="w-20 h-20 shrink-0 rounded border border-gray-200 bg-gray-50 flex items-center justify-center overflow-hidden">
          <img v-if="row.image" :src="row.image" class="w-full h-full object-cover" />
          <el-icon v-else :size="28" class="text-blue-400"><Picture /></el-icon>
        </div>
        <div class="flex-1 grid grid-cols-3 gap-x-6 gap-y-4 pt-1 text-sm">
          <div><span class="detail-label">SKU：</span>{{ row.sku || '-' }}</div>
          <div><span class="detail-label">中文品名：</span>{{ row.nameCn || '-' }}</div>
          <div><span class="detail-label">英文品名：</span>{{ row.nameEn || '-' }}</div>
          <div><span class="detail-label">SPU：</span>{{ row.spu || '-' }}</div>
          <div><span class="detail-label">物料编码：</span>{{ row.materialCode || '-' }}</div>
        </div>
        <el-button class="shrink-0" @click="$emit('edit', row)">编辑</el-button>
      </div>

      <el-tabs v-model="activeTab" class="sku-tabs px-5">
        <!-- ================ 基础信息 ================ -->
        <el-tab-pane name="base">
          <template #label>
            基础信息
            <span v-if="row.docStatus === 'draft'" class="draft-badge">草稿</span>
          </template>
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">基本信息</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <div class="detail-grid">
            <div><span class="detail-label">品类：</span>{{ row.category || '-' }}</div>
            <div><span class="detail-label">品牌：</span>{{ row.brand || '-' }}</div>
            <div><span class="detail-label">材质：</span>{{ row.material || '-' }}</div>
            <div><span class="detail-label">用途：</span>{{ row.usage || '-' }}</div>
            <div><span class="detail-label">单位：</span>{{ row.unit || '-' }}</div>
            <div><span class="detail-label">状态：</span>{{ statusLabel }}</div>
            <div><span class="detail-label">开发人：</span>{{ row.developer || '-' }}</div>
            <div><span class="detail-label">产品负责人：</span>{{ row.owner || '-' }}</div>
            <div class="col-span-4 flex items-center gap-2">
              <span class="detail-label">附件：</span>
              <span
                v-if="row.attachment"
                class="inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 rounded px-2 py-0.5"
              >
                <el-icon :size="13" class="text-gray-400"><Paperclip /></el-icon>
                {{ row.attachment }}
              </span>
              <span v-else>-</span>
            </div>
          </div>

          <h4 class="sku-section-title flex items-center gap-3 mt-6">
            规格信息
            <el-radio-group v-model="unitSystem" size="small">
              <el-radio-button value="METRIC">公制</el-radio-button>
              <el-radio-button value="IMPERIAL">英制</el-radio-button>
            </el-radio-group>
          </h4>
          <div class="detail-grid">
            <div><span class="detail-label">单品净重：</span>{{ weight(row.netWeight, row.netWeightUnit) }}</div>
            <div><span class="detail-label">单品毛重：</span>{{ weight(row.grossWeight, row.grossWeightUnit) }}</div>
            <div><span class="detail-label">单品尺寸：</span>{{ size(row.sizeL, row.sizeW, row.sizeH) }}</div>
            <div><span class="detail-label">包装尺寸：</span>{{ size(row.packL, row.packW, row.packH) }}</div>
            <div><span class="detail-label">单箱净重：</span>{{ weight(row.boxNetWeight, row.boxNetWeightUnit) }}</div>
            <div><span class="detail-label">单箱毛重：</span>{{ weight(row.boxGrossWeight, row.boxGrossWeightUnit) }}</div>
            <div><span class="detail-label">单箱数量：</span>{{ row.boxQty != null ? `${row.boxQty} pcs` : '-' }}</div>
            <div><span class="detail-label">单箱尺寸：</span>{{ size(row.boxL, row.boxW, row.boxH) }}</div>
          </div>
        </el-tab-pane>

        <!-- ================ 采购信息 ================ -->
        <el-tab-pane label="采购信息" name="purchase">
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">基本信息</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <div class="detail-grid">
            <div><span class="detail-label">采购参考交期：</span>{{ row.purchaseLeadTime != null ? `${row.purchaseLeadTime} 天` : '-' }}</div>
            <div><span class="detail-label">采购参考成本：</span>{{ money(row.purchaseCost, row.purchaseCostCurrency) }}</div>
            <div><span class="detail-label">采购负责人：</span>{{ row.purchaseOwner || '-' }}</div>
            <div><span class="detail-label">采购备注：</span>{{ row.purchaseRemark || '-' }}</div>
          </div>

          <h4 class="sku-section-title mt-6">供应商报价</h4>
          <el-table :data="row.supplierQuotes ?? []" border size="small">
            <el-table-column prop="supplierName" label="供应商名称" min-width="200" />
            <el-table-column prop="supplierCode" label="供应商代码" width="110" />
            <el-table-column label="是否含税" width="90">
              <template #default="{ row: q }">{{ q.taxIncluded === 'Y' ? '是' : q.taxIncluded === 'N' ? '否' : '-' }}</template>
            </el-table-column>
            <el-table-column prop="currency" label="币种" width="80" />
            <el-table-column label="税率" width="90">
              <template #default="{ row: q }">{{ q.taxRate != null ? `${q.taxRate}%` : '-' }}</template>
            </el-table-column>
            <el-table-column label="不含税单价" width="130">
              <template #default="{ row: q }">{{ money(q.priceExclTax, q.priceCurrency) }}</template>
            </el-table-column>
            <el-table-column label="交期" width="90">
              <template #default="{ row: q }">{{ q.leadTime != null ? `${q.leadTime} 天` : '-' }}</template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!(row.supplierQuotes ?? []).length" description="暂无供应商报价" :image-size="60" />
        </el-tab-pane>

        <!-- ================ 物流信息 ================ -->
        <el-tab-pane label="物流信息" name="logistics">
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">报关信息</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <div class="detail-grid">
            <div><span class="detail-label">中文报关名：</span>{{ row.customsNameCn || '-' }}</div>
            <div><span class="detail-label">英文报关名：</span>{{ row.customsNameEn || '-' }}</div>
            <div><span class="detail-label">报关材质：</span>{{ row.customsMaterial || '-' }}</div>
            <div><span class="detail-label">报关用途：</span>{{ row.customsUsage || '-' }}</div>
            <div><span class="detail-label">报关HSCODE：</span>{{ row.hsCode || '-' }}</div>
            <div><span class="detail-label">报关单价：</span>{{ money(row.customsPrice, row.customsPriceCurrency) }}</div>
            <div><span class="detail-label">货物属性：</span>{{ row.cargoAttribute || '-' }}</div>
            <div><span class="detail-label">报关单位：</span>{{ row.customsUnit || '-' }}</div>
            <div><span class="detail-label">报关型号：</span>{{ row.customsModel || '-' }}</div>
            <div><span class="detail-label">品牌类型：</span>{{ row.brandType || '-' }}</div>
            <div><span class="detail-label">原产地（地区）：</span>{{ row.originPlace || '-' }}</div>
            <div><span class="detail-label">境内货源地：</span>{{ row.domesticSource || '-' }}</div>
            <div class="col-span-2"><span class="detail-label">出口享惠情况：</span>{{ row.exportBenefit || '-' }}</div>
            <div><span class="detail-label">征免：</span>{{ row.taxExemption || '-' }}</div>
            <div><span class="detail-label">物流负责人：</span>{{ row.logisticsOwner || '-' }}</div>
            <div class="col-span-2"><span class="detail-label">其他申报要素：</span>{{ row.otherDeclareElements || '-' }}</div>
          </div>

          <h4 class="sku-section-title mt-6">清关信息</h4>
          <div class="detail-grid">
            <div><span class="detail-label">清关HSCODE：</span>{{ row.clearanceHsCode || '-' }}</div>
            <div><span class="detail-label">清关单价：</span>{{ money(row.clearancePrice, row.clearancePriceCurrency) }}</div>
            <div><span class="detail-label">清关型号：</span>{{ row.clearanceModel || '-' }}</div>
            <div><span class="detail-label">清关税率：</span>{{ row.clearanceTaxRate != null ? `${row.clearanceTaxRate}%` : '-' }}</div>
          </div>
        </el-tab-pane>

        <!-- ================ 财务信息 ================ -->
        <el-tab-pane label="财务信息" name="finance">
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">主体信息</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <div class="detail-grid">
            <div><span class="detail-label">采购主体：</span>{{ row.purchaseEntity || '-' }}</div>
            <div><span class="detail-label">报关主体：</span>{{ row.customsEntity || '-' }}</div>
            <div><span class="detail-label">销售主体：</span>{{ row.salesEntity || '-' }}</div>
            <div><span class="detail-label">财务负责人：</span>{{ row.financeOwner || '-' }}</div>
          </div>
        </el-tab-pane>

        <!-- ================ 图片信息 ================ -->
        <el-tab-pane label="图片信息" name="images">
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">产品图片</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <div v-if="allImages.length" class="flex flex-wrap gap-3">
            <div v-for="(img, idx) in allImages" :key="idx" class="w-24 h-24 rounded-md border border-gray-200 overflow-hidden">
              <img :src="img" class="w-full h-full object-cover" />
            </div>
          </div>
          <el-empty v-else description="暂无图片" :image-size="60" />
        </el-tab-pane>

        <!-- ================ 合规认证 ================ -->
        <el-tab-pane label="合规认证" name="cert">
          <div class="flex items-center justify-between mb-4">
            <h4 class="sku-section-title !mb-0">认证信息</h4>
            <el-button size="small" @click="$emit('edit', row)">编辑</el-button>
          </div>
          <el-table :data="row.certifications ?? []" border size="small">
            <el-table-column prop="certType" label="认证类型" width="100" />
            <el-table-column prop="certOrg" label="认证机构" min-width="180" />
            <el-table-column prop="country" label="国家" width="90" />
            <el-table-column prop="applyCompany" label="申请公司" min-width="170" />
            <el-table-column prop="testDate" label="测试时间" width="110" />
            <el-table-column prop="publishDate" label="发布时间" width="110" />
            <el-table-column prop="certNo" label="证书编号" width="140" />
            <el-table-column label="附件" width="140">
              <template #default="{ row: c }">
                <span v-if="c.attachment" class="text-blue-600 cursor-pointer hover:underline" @click="previewCert(c)">
                  {{ c.attachment }}
                </span>
                <span v-else>-</span>
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-if="!(row.certifications ?? []).length" description="暂无认证信息" :image-size="60" />
        </el-tab-pane>

        <!-- ================ 操作日志 ================ -->
        <el-tab-pane label="操作日志" name="log">
          <el-timeline class="pt-1">
            <el-timeline-item
              v-for="(log, idx) in operationLogs"
              :key="idx"
              :timestamp="log.time"
              placement="top"
            >
              <span class="text-sm text-gray-700">{{ log.user }} {{ log.action }}</span>
            </el-timeline-item>
          </el-timeline>
        </el-tab-pane>
      </el-tabs>
    </div>

    <template #footer>
      <div class="flex justify-center gap-3 pb-1">
        <el-button @click="$emit('update:modelValue', false)">关闭</el-button>
        <el-button @click="$emit('copy', row)">复制</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Paperclip, Picture } from '@element-plus/icons-vue'
import type { Certification, Product } from '@/types'
import { statusOptions } from './skuOptions'
import { formatDateTime } from '@/utils/format'

const props = defineProps<{
  modelValue: boolean
  row: Product | null
}>()

defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'edit', row: Product | null): void
  (e: 'copy', row: Product | null): void
}>()

const activeTab = ref('base')
/** 详情页单位制切换仅影响展示（原型仅做换算展示） */
const unitSystem = ref<'METRIC' | 'IMPERIAL'>('METRIC')

watch(
  () => props.modelValue,
  (visible) => {
    if (visible) {
      activeTab.value = 'base'
      unitSystem.value = props.row?.unitSystem ?? 'METRIC'
    }
  },
)

const statusLabel = computed(() => {
  const v = props.row?.status
  return statusOptions.find((o) => o.value === v)?.label ?? (v === 'enabled' ? '启用' : v === 'disabled' ? '停用' : '-')
})

const allImages = computed(() => {
  const list: string[] = []
  if (props.row?.image) list.push(props.row.image)
  ;(props.row?.images ?? []).forEach((img) => {
    if (img && !list.includes(img)) list.push(img)
  })
  return list
})

const GRAM_PER_OZ = 28.3495
const CM_PER_INCH = 2.54

function weight(value: number | null | undefined, unit?: string): string {
  if (value === null || value === undefined) return '-'
  if (unitSystem.value === 'IMPERIAL') {
    const grams = unit === 'kg' ? value * 1000 : value
    return `${(grams / GRAM_PER_OZ).toFixed(4)} oz`
  }
  return `${Number(value).toFixed(4)} ${unit || 'g'}`
}

function size(l?: number | null, w?: number | null, h?: number | null): string {
  const dims = [l, w, h]
  if (dims.every((d) => d === null || d === undefined)) return '-'
  const conv = (v: number | null | undefined) => {
    const n = Number(v ?? 0)
    return unitSystem.value === 'IMPERIAL' ? (n / CM_PER_INCH).toFixed(2) : n.toFixed(2)
  }
  return `${conv(l)} x ${conv(w)} x ${conv(h)} ${unitSystem.value === 'IMPERIAL' ? 'in' : 'cm'}`
}

function money(value: number | null | undefined, currency?: string): string {
  if (value === null || value === undefined) return '-'
  return `${Number(value).toFixed(2)} ${currency || 'CNY'}`
}

/** 操作日志（原型：根据创建/更新时间生成展示数据） */
const operationLogs = computed(() => {
  if (!props.row) return []
  const logs: { time: string; user: string; action: string }[] = []
  if (props.row.updatedAt) {
    logs.push({
      time: formatDateTime(props.row.updatedAt),
      user: props.row.updatedBy || '系统管理员',
      action: '更新了 SKU 资料',
    })
  }
  logs.push({
    time: formatDateTime(props.row.createdAt),
    user: props.row.updatedBy || '系统管理员',
    action: '创建了该 SKU',
  })
  return logs
})

function previewCert(cert: Certification) {
  ElMessage.info(`预览「${cert.attachment}」：原型环境未存储文件内容，接入后端后支持在线预览`)
}
</script>

<style scoped>
.sku-section-title {
  @apply text-sm font-semibold text-gray-800 mb-4 mt-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
.sku-tabs :deep(.el-tabs__content) {
  padding-top: 16px;
  padding-bottom: 20px;
}
.detail-grid {
  @apply grid grid-cols-4 gap-x-6 gap-y-5 text-sm text-gray-800;
}
.detail-label {
  @apply text-gray-500;
}
.draft-badge {
  @apply inline-block ml-1 px-1 text-xs leading-5 text-green-700 border border-green-600 rounded-sm;
}
</style>
