<template>
  <el-dialog
    :model-value="modelValue"
    :title="editingId ? '编辑SKU' : '添加SKU'"
    width="1240px"
    top="4vh"
    :close-on-click-modal="false"
    destroy-on-close
    class="sku-form-dialog"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <div class="border border-gray-200 rounded-md">
      <!-- 头部：产品图片 + 关键识别字段 -->
      <el-form ref="headFormRef" :model="form" :rules="rules" label-position="right" label-width="88px">
        <div class="flex gap-6 px-5 pt-5 pb-1">
          <label
            class="w-24 h-24 shrink-0 rounded-md border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors overflow-hidden bg-white"
          >
            <img v-if="form.image" :src="form.image" class="w-full h-full object-cover" />
            <span v-else class="text-3xl text-gray-300 font-light">+</span>
            <input type="file" accept="image/jpeg,image/png,image/webp" class="hidden" @change="onImagePick" />
          </label>
          <div class="flex-1 grid grid-cols-3 gap-x-6">
            <el-form-item label="SKU" prop="sku" required>
              <el-input v-model="form.sku" placeholder="仅可使用字母/数字/短杠/下划线" :disabled="!!editingId" />
            </el-form-item>
            <el-form-item label="中文品名" prop="nameCn" required>
              <el-input v-model="form.nameCn" placeholder="请输入" />
            </el-form-item>
            <el-form-item label="英文品名" prop="nameEn" required>
              <el-input v-model="form.nameEn" placeholder="请输入" />
            </el-form-item>
            <el-form-item label="SPU" prop="spu">
              <el-select v-model="form.spu" placeholder="请输入" filterable clearable class="!w-full">
                <el-option v-for="opt in spuOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
              </el-select>
            </el-form-item>
            <el-form-item label="物料编码" prop="materialCode" required>
              <el-input v-model="form.materialCode" placeholder="请输入" :disabled="!!editingId" />
            </el-form-item>
          </div>
        </div>

        <!-- 页签 -->
        <el-tabs v-model="activeTab" class="sku-tabs px-5">
          <!-- ================ 基础信息 ================ -->
          <el-tab-pane label="基础信息" name="base">
            <h4 class="sku-section-title">基本信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="分类" prop="category">
                <el-select v-model="form.category" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in categoryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="品牌" prop="brand">
                <el-select v-model="form.brand" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in brandOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="材质" prop="material">
                <el-input v-model="form.material" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="用途" prop="usage">
                <el-input v-model="form.usage" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="单位" prop="unit">
                <el-select v-model="form.unit" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in unitOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="状态" prop="status">
                <el-select v-model="form.status" placeholder="请输入" clearable class="!w-full">
                  <el-option v-for="opt in statusOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="开发人" prop="developer">
                <el-select v-model="form.developer" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="产品负责人" prop="owner">
                <el-select v-model="form.owner" placeholder="请输入" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="附件" class="col-span-4">
                <div class="flex items-center gap-3">
                  <label class="inline-flex items-center gap-1 text-blue-600 cursor-pointer hover:text-blue-700 text-sm">
                    <el-icon :size="14"><Upload /></el-icon>
                    上传附件
                    <input type="file" accept=".xls,.xlsx,.pdf" class="hidden" @change="onFilePick('attachment', $event)" />
                  </label>
                  <span
                    v-if="form.attachment"
                    class="inline-flex items-center gap-1.5 text-sm text-gray-600 bg-gray-100 rounded px-2 py-0.5"
                  >
                    <el-icon :size="13" class="text-gray-400"><Paperclip /></el-icon>
                    {{ form.attachment }}
                    <el-icon :size="13" class="text-gray-400 cursor-pointer hover:text-red-500" @click="form.attachment = ''"><Close /></el-icon>
                  </span>
                </div>
              </el-form-item>
            </div>

            <h4 class="sku-section-title flex items-center gap-3">
              规格信息
              <el-radio-group v-model="form.unitSystem" size="small">
                <el-radio-button value="METRIC">公制</el-radio-button>
                <el-radio-button value="IMPERIAL">英制</el-radio-button>
              </el-radio-group>
            </h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="单品净重">
                <NumberWithUnit v-model="form.netWeight" v-model:unit="form.netWeightUnit" :units="weightUnits" />
              </el-form-item>
              <el-form-item label="单品毛重">
                <NumberWithUnit v-model="form.grossWeight" v-model:unit="form.grossWeightUnit" :units="weightUnits" />
              </el-form-item>
              <el-form-item label="单品尺寸">
                <SizeInput v-model:l="form.sizeL" v-model:w="form.sizeW" v-model:h="form.sizeH" />
              </el-form-item>
              <el-form-item label="包装尺寸">
                <SizeInput v-model:l="form.packL" v-model:w="form.packW" v-model:h="form.packH" />
              </el-form-item>
              <el-form-item label="单箱净重">
                <NumberWithUnit v-model="form.boxNetWeight" v-model:unit="form.boxNetWeightUnit" :units="weightUnits" />
              </el-form-item>
              <el-form-item label="单箱毛重">
                <NumberWithUnit v-model="form.boxGrossWeight" v-model:unit="form.boxGrossWeightUnit" :units="weightUnits" />
              </el-form-item>
              <el-form-item label="单箱数量">
                <div class="suffix-input-wrap">
                  <el-input v-model.number="form.boxQty" placeholder="请输入" />
                  <span class="suffix-tag">pcs</span>
                </div>
              </el-form-item>
              <el-form-item label="单箱尺寸">
                <SizeInput v-model:l="form.boxL" v-model:w="form.boxW" v-model:h="form.boxH" />
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ================ 采购信息 ================ -->
          <el-tab-pane label="采购信息" name="purchase">
            <h4 class="sku-section-title">基本信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="采购参考交期">
                <div class="suffix-input-wrap">
                  <el-input v-model.number="form.purchaseLeadTime" placeholder="请输入" />
                  <span class="suffix-tag">天</span>
                </div>
              </el-form-item>
              <el-form-item label="采购参考成本">
                <NumberWithUnit v-model="form.purchaseCost" v-model:unit="form.purchaseCostCurrency" :units="currencyOptions" unit-width="80" />
              </el-form-item>
              <el-form-item label="采购负责人">
                <el-select v-model="form.purchaseOwner" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="采购备注">
                <el-input v-model="form.purchaseRemark" placeholder="请输入" />
              </el-form-item>
            </div>

            <h4 class="sku-section-title">供应商报价</h4>
            <el-table :data="form.supplierQuotes" border size="small" class="mb-3">
              <el-table-column label="供应商名称" min-width="220">
                <template #default="{ row }">
                  <el-select
                    :model-value="row.supplierName"
                    placeholder="请选择供应商"
                    filterable
                    class="!w-full"
                    popper-class="supplier-option-popper"
                    @update:model-value="onSupplierChange(row, $event)"
                  >
                    <el-option v-for="opt in supplierOptions" :key="opt.value" :label="opt.label" :value="opt.value">
                      <div class="flex justify-between gap-4">
                        <span>{{ opt.label }}</span>
                        <span class="text-gray-400">{{ opt.code }}</span>
                      </div>
                    </el-option>
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="供应商代码" width="110">
                <template #default="{ row }">
                  <span class="text-gray-500">{{ row.supplierCode || '-' }}</span>
                </template>
              </el-table-column>
              <el-table-column label="是否含税" width="100">
                <template #default="{ row }">
                  <el-select v-model="row.taxIncluded" class="!w-full">
                    <el-option v-for="opt in taxIncludedOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="币种" width="100">
                <template #default="{ row }">
                  <el-select v-model="row.currency" class="!w-full">
                    <el-option v-for="opt in currencyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="税率" width="110">
                <template #default="{ row }">
                  <div class="suffix-input-wrap">
                    <el-input v-model.number="row.taxRate" />
                    <span class="suffix-tag">%</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="不含税单价" width="170">
                <template #default="{ row }">
                  <NumberWithUnit v-model="row.priceExclTax" v-model:unit="row.priceCurrency" :units="currencyOptions" unit-width="72" />
                </template>
              </el-table-column>
              <el-table-column label="交期" width="110">
                <template #default="{ row }">
                  <div class="suffix-input-wrap">
                    <el-input v-model.number="row.leadTime" />
                    <span class="suffix-tag">天</span>
                  </div>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="70" align="center">
                <template #default="{ $index }">
                  <span class="text-red-500 text-sm cursor-pointer hover:underline" @click="form.supplierQuotes.splice($index, 1)">删除</span>
                </template>
              </el-table-column>
            </el-table>
            <el-button size="small" @click="addQuote">+ 添加供应商报价</el-button>
          </el-tab-pane>

          <!-- ================ 物流信息 ================ -->
          <el-tab-pane label="物流信息" name="logistics">
            <h4 class="sku-section-title">报关信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="中文报关名" prop="customsNameCn" required>
                <el-input v-model="form.customsNameCn" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="英文报关名" prop="customsNameEn" required>
                <el-input v-model="form.customsNameEn" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="报关材质">
                <el-input v-model="form.customsMaterial" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="报关用途">
                <el-input v-model="form.customsUsage" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="报关HSCODE" prop="hsCode" required>
                <el-input v-model="form.hsCode" placeholder="请输入">
                  <template #suffix>
                    <el-icon class="cursor-pointer text-gray-400 hover:text-blue-500" title="HS 编码查询" @click="openHsQuery"><TopRight /></el-icon>
                  </template>
                </el-input>
              </el-form-item>
              <el-form-item label="报关单价" prop="customsPrice" required>
                <NumberWithUnit v-model="form.customsPrice" v-model:unit="form.customsPriceCurrency" :units="currencyOptions" unit-width="80" />
              </el-form-item>
              <el-form-item label="货物属性">
                <el-select v-model="form.cargoAttribute" placeholder="请选择" clearable class="!w-full">
                  <el-option v-for="opt in cargoAttributeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="报关单位">
                <el-input v-model="form.customsUnit" placeholder="如：件、个、kg" />
              </el-form-item>
              <el-form-item label="报关型号">
                <el-input v-model="form.customsModel" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="品牌类型">
                <el-select v-model="form.brandType" placeholder="请选择" clearable class="!w-full">
                  <el-option v-for="opt in brandTypeOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="原产地（地区）">
                <el-select v-model="form.originPlace" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in originOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="境内货源地">
                <el-input v-model="form.domesticSource" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="出口享惠情况" class="col-span-2">
                <el-select v-model="form.exportBenefit" placeholder="请选择" clearable class="!w-full">
                  <el-option v-for="opt in exportBenefitOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="征免">
                <el-input v-model="form.taxExemption" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="物流负责人">
                <el-select v-model="form.logisticsOwner" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="其他申报要素" class="col-span-2">
                <el-input v-model="form.otherDeclareElements" placeholder="请输入" />
              </el-form-item>
            </div>

            <h4 class="sku-section-title">清关信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="清关HSCODE">
                <el-input v-model="form.clearanceHsCode" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="清关单价">
                <NumberWithUnit v-model="form.clearancePrice" v-model:unit="form.clearancePriceCurrency" :units="currencyOptions" unit-width="80" />
              </el-form-item>
              <el-form-item label="清关型号">
                <el-input v-model="form.clearanceModel" placeholder="请输入" />
              </el-form-item>
              <el-form-item label="清关税率">
                <div class="suffix-input-wrap">
                  <el-input v-model.number="form.clearanceTaxRate" placeholder="请输入" />
                  <span class="suffix-tag">%</span>
                </div>
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ================ 财务信息 ================ -->
          <el-tab-pane label="财务信息" name="finance">
            <h4 class="sku-section-title">主体信息</h4>
            <div class="grid grid-cols-4 gap-x-6">
              <el-form-item label="采购主体" prop="purchaseEntity" required>
                <el-select v-model="form.purchaseEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="报关主体">
                <el-select v-model="form.customsEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="销售主体">
                <el-select v-model="form.salesEntity" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in companyOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
              <el-form-item label="财务负责人">
                <el-select v-model="form.financeOwner" placeholder="请选择" filterable clearable class="!w-full">
                  <el-option v-for="opt in userOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                </el-select>
              </el-form-item>
            </div>
          </el-tab-pane>

          <!-- ================ 图片信息 ================ -->
          <el-tab-pane label="图片信息" name="images">
            <h4 class="sku-section-title">产品图片</h4>
            <div class="flex flex-wrap gap-3 pb-4">
              <div
                v-for="(img, idx) in form.images"
                :key="idx"
                class="relative w-24 h-24 rounded-md border border-gray-200 overflow-hidden group"
              >
                <img :src="img" class="w-full h-full object-cover" />
                <div
                  class="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center cursor-pointer"
                  @click="form.images.splice(idx, 1)"
                >
                  <el-icon class="text-white" :size="18"><Delete /></el-icon>
                </div>
              </div>
              <label
                class="w-24 h-24 rounded-md border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-blue-400 transition-colors bg-gray-50"
              >
                <span class="text-3xl text-gray-300 font-light">+</span>
                <input type="file" accept="image/jpeg,image/png,image/webp" multiple class="hidden" @change="onImagesPick" />
              </label>
            </div>
            <p class="text-xs text-gray-400">支持 jpg / png / webp，可上传多张</p>
          </el-tab-pane>

          <!-- ================ 合规认证 ================ -->
          <el-tab-pane label="合规认证" name="cert">
            <h4 class="sku-section-title">认证信息</h4>
            <el-table :data="form.certifications" border size="small" class="mb-3">
              <el-table-column label="认证类型" min-width="110">
                <template #default="{ row }"><el-input v-model="row.certType" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="认证机构" min-width="150">
                <template #default="{ row }"><el-input v-model="row.certOrg" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="国家" width="130">
                <template #default="{ row }">
                  <el-select v-model="row.country" placeholder="请输入" filterable clearable class="!w-full">
                    <el-option v-for="opt in countryOptions" :key="opt.value" :label="opt.label" :value="opt.value" />
                  </el-select>
                </template>
              </el-table-column>
              <el-table-column label="申请公司" min-width="150">
                <template #default="{ row }"><el-input v-model="row.applyCompany" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="测试时间" width="150">
                <template #default="{ row }">
                  <el-date-picker v-model="row.testDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-full" />
                </template>
              </el-table-column>
              <el-table-column label="发布时间" width="150">
                <template #default="{ row }">
                  <el-date-picker v-model="row.publishDate" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" class="!w-full" />
                </template>
              </el-table-column>
              <el-table-column label="证书编号" min-width="130">
                <template #default="{ row }"><el-input v-model="row.certNo" placeholder="请输入" /></template>
              </el-table-column>
              <el-table-column label="附件" width="130">
                <template #default="{ row }">
                  <span
                    v-if="row.attachment"
                    class="inline-flex items-center gap-1 text-xs text-gray-600 bg-gray-100 rounded px-1.5 py-0.5 max-w-full"
                  >
                    <span class="truncate">{{ row.attachment }}</span>
                    <el-icon :size="12" class="text-gray-400 cursor-pointer hover:text-red-500 shrink-0" @click="row.attachment = ''"><Close /></el-icon>
                  </span>
                  <label v-else class="text-blue-600 text-xs cursor-pointer hover:underline">
                    上传附件
                    <input type="file" class="hidden" @change="onCertFilePick(row, $event)" />
                  </label>
                </template>
              </el-table-column>
              <el-table-column label="操作" width="70" align="center">
                <template #default="{ $index }">
                  <span class="text-red-500 text-sm cursor-pointer hover:underline" @click="form.certifications.splice($index, 1)">删除</span>
                </template>
              </el-table-column>
            </el-table>
            <el-button size="small" @click="addCertification">+ 添加认证</el-button>
          </el-tab-pane>
        </el-tabs>
      </el-form>
    </div>

    <template #footer>
      <div class="flex justify-center gap-3 pb-1">
        <el-button @click="$emit('update:modelValue', false)">取消</el-button>
        <el-button :loading="submitting" @click="submit('draft')">暂存</el-button>
        <el-button type="primary" :loading="submitting" @click="submit('submitted')">提交</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { h, reactive, ref, watch, defineComponent } from 'vue'
import type { PropType } from 'vue'
import type { FormInstance, FormRules } from 'element-plus'
import { ElInput, ElMessage, ElOption, ElSelect } from 'element-plus'
import { Close, Delete, Paperclip, TopRight, Upload } from '@element-plus/icons-vue'
import type { Certification, Product, SupplierQuote } from '@/types'
import type { OptionItem } from '@/components/crud/types'
import {
  brandOptions,
  brandTypeOptions,
  cargoAttributeOptions,
  categoryOptions,
  companyOptions,
  countryOptions,
  currencyOptions,
  exportBenefitOptions,
  originOptions,
  spuOptions,
  statusOptions,
  supplierOptions,
  taxIncludedOptions,
  unitOptions,
  userOptions,
  weightUnits,
} from './skuOptions'

/** 数字输入 + 右侧单位/币种下拉的组合控件 */
const NumberWithUnit = defineComponent({
  props: {
    modelValue: { type: [Number, null] as PropType<number | null>, default: null },
    unit: { type: String, default: '' },
    units: { type: Array as PropType<OptionItem[]>, required: true },
    unitWidth: { type: String, default: '64' },
  },
  emits: ['update:modelValue', 'update:unit'],
  setup(props, { emit }) {
    return () =>
      h('div', { class: 'flex w-full' }, [
        h(ElInput, {
          modelValue: props.modelValue === null || props.modelValue === undefined ? '' : String(props.modelValue),
          placeholder: '请输入',
          class: 'flex-1 number-unit-input',
          'onUpdate:modelValue': (v: string) => {
            const n = v === '' ? null : Number(v)
            emit('update:modelValue', n === null || Number.isNaN(n) ? null : n)
          },
        }),
        h(
          ElSelect,
          {
            modelValue: props.unit,
            class: 'number-unit-select shrink-0',
            style: { width: props.unitWidth + 'px' },
            'onUpdate:modelValue': (v: string) => emit('update:unit', v),
          },
          () => props.units.map((u) => h(ElOption, { key: u.value, label: u.label, value: u.value })),
        ),
      ])
  },
})

/** 长×宽×高 组合输入（单位 cm） */
const SizeInput = defineComponent({
  props: {
    l: { type: [Number, null] as PropType<number | null>, default: null },
    w: { type: [Number, null] as PropType<number | null>, default: null },
    h: { type: [Number, null] as PropType<number | null>, default: null },
  },
  emits: ['update:l', 'update:w', 'update:h'],
  setup(props, { emit }) {
    const cell = (key: 'l' | 'w' | 'h', placeholder: string) =>
      h(ElInput, {
        modelValue: props[key] === null || props[key] === undefined ? '' : String(props[key]),
        placeholder,
        class: 'size-cell',
        'onUpdate:modelValue': (v: string) => {
          const n = v === '' ? null : Number(v)
          emit(`update:${key}`, n === null || Number.isNaN(n) ? null : n)
        },
      })
    return () =>
      h('div', { class: 'size-input-wrap flex w-full items-stretch' }, [
        cell('l', '长'),
        cell('w', '宽'),
        cell('h', '高'),
        h('span', { class: 'suffix-tag' }, 'cm'),
      ])
  },
})

const props = defineProps<{
  modelValue: boolean
  /** 编辑时传入的记录 id，null 表示新增 */
  editingId: number | null
  /** 编辑时的初始数据 */
  initial?: Partial<Product> | null
  submitting?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'submit', payload: Record<string, any>, docStatus: 'draft' | 'submitted'): void
}>()

const activeTab = ref('base')
const headFormRef = ref<FormInstance>()

function emptyQuote(): SupplierQuote {
  return {
    supplierName: '',
    supplierCode: '',
    taxIncluded: 'Y',
    currency: 'CNY',
    taxRate: null,
    priceExclTax: null,
    priceCurrency: 'CNY',
    leadTime: null,
  }
}

function emptyCertification(): Certification {
  return {
    certType: '',
    certOrg: '',
    country: '',
    applyCompany: '',
    testDate: '',
    publishDate: '',
    certNo: '',
    attachment: '',
  }
}

function defaults(): Record<string, any> {
  return {
    image: '',
    sku: '',
    spu: '',
    nameCn: '',
    nameEn: '',
    materialCode: '',
    category: '',
    unit: '',
    brand: '',
    status: 'enabled',
    material: '',
    developer: '',
    usage: '',
    owner: '',
    attachment: '',
    unitSystem: 'METRIC',
    netWeight: null,
    netWeightUnit: 'g',
    boxNetWeight: null,
    boxNetWeightUnit: 'g',
    grossWeight: null,
    grossWeightUnit: 'g',
    boxGrossWeight: null,
    boxGrossWeightUnit: 'g',
    sizeL: null,
    sizeW: null,
    sizeH: null,
    boxQty: null,
    packL: null,
    packW: null,
    packH: null,
    boxL: null,
    boxW: null,
    boxH: null,
    purchaseLeadTime: null,
    purchaseCost: null,
    purchaseCostCurrency: 'CNY',
    purchaseOwner: '',
    purchaseRemark: '',
    supplierQuotes: [emptyQuote()],
    customsNameCn: '',
    customsNameEn: '',
    customsMaterial: '',
    customsUsage: '',
    hsCode: '',
    customsPrice: null,
    customsPriceCurrency: 'CNY',
    cargoAttribute: '',
    customsUnit: '',
    customsModel: '',
    brandType: '',
    originPlace: '',
    domesticSource: '',
    exportBenefit: '',
    taxExemption: '',
    otherDeclareElements: '',
    logisticsOwner: '',
    clearanceHsCode: '',
    clearancePrice: null,
    clearancePriceCurrency: 'CNY',
    clearanceModel: '',
    clearanceTaxRate: null,
    purchaseEntity: '',
    customsEntity: '',
    salesEntity: '',
    financeOwner: '',
    images: [],
    certifications: [],
  }
}

const form = reactive<Record<string, any>>(defaults())

watch(
  () => props.modelValue,
  (visible) => {
    if (!visible) return
    activeTab.value = 'base'
    Object.assign(form, defaults())
    if (props.initial) {
      // 深拷贝，避免弹窗内编辑直接改动列表行数据
      const clone = JSON.parse(JSON.stringify(props.initial))
      Object.assign(form, clone)
      if (!form.supplierQuotes?.length) form.supplierQuotes = [emptyQuote()]
      if (!form.images) form.images = []
      if (!form.certifications) form.certifications = []
    }
  },
)

const rules: FormRules = {
  sku: [
    { required: true, message: '请输入SKU', trigger: 'blur' },
    { pattern: /^[A-Za-z0-9_-]+$/, message: '仅可使用字母/数字/短杠/下划线', trigger: 'blur' },
  ],
  nameCn: [
    { required: true, message: '请输入中文品名', trigger: 'blur' },
    { min: 1, max: 100, message: '1-100 个字符', trigger: 'blur' },
  ],
  nameEn: [
    { required: true, message: '请输入英文品名', trigger: 'blur' },
    { min: 1, max: 200, message: '1-200 个字符', trigger: 'blur' },
  ],
  materialCode: [
    { required: true, message: '请输入物料编码', trigger: 'blur' },
    { min: 1, max: 50, message: '1-50 个字符', trigger: 'blur' },
  ],
  customsNameCn: [{ required: true, message: '请输入中文报关名', trigger: 'blur' }],
  customsNameEn: [{ required: true, message: '请输入英文报关名', trigger: 'blur' }],
  hsCode: [{ required: true, message: '请输入报关HSCODE', trigger: 'blur' }],
  customsPrice: [{ required: true, message: '请输入报关单价', trigger: 'blur' }],
  purchaseEntity: [{ required: true, message: '请选择采购主体', trigger: 'change' }],
}

/** 校验失败时的字段 -> 页签映射，自动切到出错页签 */
const fieldTabMap: Record<string, string> = {
  customsNameCn: 'logistics',
  customsNameEn: 'logistics',
  hsCode: 'logistics',
  customsPrice: 'logistics',
  purchaseEntity: 'finance',
}

function onSupplierChange(row: SupplierQuote, name: string) {
  row.supplierName = name
  // 供应商代码随选择带出（快照存储）
  row.supplierCode = supplierOptions.find((s) => s.value === name)?.code ?? ''
}

function addQuote() {
  form.supplierQuotes.push(emptyQuote())
}

function addCertification() {
  form.certifications.push(emptyCertification())
}

function openHsQuery() {
  window.open('https://www.hsbianma.com/', '_blank')
}

function onImagePick(event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = () => {
    form.image = reader.result as string
  }
  reader.readAsDataURL(file)
  ;(event.target as HTMLInputElement).value = ''
}

function onImagesPick(event: Event) {
  const files = [...((event.target as HTMLInputElement).files ?? [])]
  files.forEach((file) => {
    const reader = new FileReader()
    reader.onload = () => {
      form.images.push(reader.result as string)
    }
    reader.readAsDataURL(file)
  })
  ;(event.target as HTMLInputElement).value = ''
}

function onFilePick(prop: string, event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  form[prop] = file.name
  ;(event.target as HTMLInputElement).value = ''
}

function onCertFilePick(row: Certification, event: Event) {
  const file = (event.target as HTMLInputElement).files?.[0]
  if (!file) return
  row.attachment = file.name
  ;(event.target as HTMLInputElement).value = ''
}

async function submit(docStatus: 'draft' | 'submitted') {
  // 暂存仅要求头部关键字段可定位记录，提交做完整校验
  if (docStatus === 'submitted') {
    const valid = await headFormRef.value
      ?.validate()
      .catch((fields: Record<string, unknown>) => {
        const firstField = Object.keys(fields ?? {})[0]
        if (firstField && fieldTabMap[firstField]) activeTab.value = fieldTabMap[firstField]
        return false
      })
    if (!valid) return
  } else if (!form.sku && !form.nameCn) {
    ElMessage.warning('暂存至少需要填写 SKU 或中文品名')
    return
  }
  // 过滤空白子表行
  const payload = JSON.parse(JSON.stringify(form))
  payload.supplierQuotes = (payload.supplierQuotes as SupplierQuote[]).filter((q) => q.supplierName)
  payload.certifications = (payload.certifications as Certification[]).filter(
    (c) => c.certType || c.certNo || c.certOrg,
  )
  emit('submit', payload, docStatus)
}
</script>

<style scoped>
.sku-section-title {
  @apply text-sm font-semibold text-gray-800 mb-4 mt-1 pl-2 border-l-[3px] border-blue-500 leading-none py-0.5;
}
.sku-tabs :deep(.el-tabs__content) {
  padding-top: 16px;
  padding-bottom: 16px;
}
.suffix-input-wrap {
  @apply flex w-full items-stretch;
}
.suffix-input-wrap :deep(.el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
.suffix-tag {
  @apply inline-flex items-center px-2.5 text-xs text-gray-500 bg-gray-50 border border-l-0 border-[var(--el-border-color)] rounded-r-md whitespace-nowrap;
}
:deep(.number-unit-input .el-input__wrapper) {
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}
:deep(.number-unit-select .el-select__wrapper) {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  margin-left: -1px;
}
.size-input-wrap :deep(.size-cell .el-input__wrapper) {
  border-radius: 0;
  margin-left: -1px;
}
.size-input-wrap :deep(.size-cell:first-child .el-input__wrapper) {
  border-top-left-radius: var(--el-border-radius-base);
  border-bottom-left-radius: var(--el-border-radius-base);
  margin-left: 0;
}
</style>
