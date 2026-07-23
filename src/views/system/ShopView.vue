<template>
  <CrudPage :config="config" :api="shopApi">
    <template #col-shopStatus="{ row }">
      <StatusBadge :type="row.shopStatus === '运营中' ? 'success' : 'danger'" :label="row.shopStatus" />
    </template>
    <template #col-healthRating="{ row }">
      <StatusBadge
        :type="row.healthRating === 'GREAT' ? 'success' : row.healthRating === 'GOOD' ? 'primary' : 'warning'"
        :label="row.healthRating"
      />
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import CrudPage from '@/components/crud/CrudPage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { shopApi } from '@/mock'
import { brands, companies, warehouses } from '@/mock/data'

const platformOptions = ['Amazon SC', 'Amazon VC'].map((v) => ({ label: v, value: v }))
const regionOptions = ['北美', '欧洲', '亚太'].map((v) => ({ label: v, value: v }))
const countryOptions = ['美国', '加拿大', '德国', '英国', '法国', '日本', '澳大利亚'].map((v) => ({
  label: v,
  value: v,
}))
const levelOptions = ['S', 'A', 'B', 'C'].map((v) => ({ label: v, value: v }))
const shopStatusOptions = [
  { label: '运营中', value: '运营中' },
  { label: '申诉中', value: '申诉中' },
]
const bizLineOptions = [
  { label: '电商', value: '电商' },
  { label: '品牌', value: '品牌' },
]
const brandOptions = brands.map((b) => ({ label: b.name, value: b.name }))
const entityOptions = companies.map((c) => ({ label: c.shortName, value: c.shortName }))
const warehouseOptions = warehouses.map((w) => ({ label: w.name, value: w.name }))
const recordOptions = [
  { label: '品牌备案', value: '品牌备案' },
  { label: '品牌授权', value: '品牌授权' },
]

const config: CrudPageConfig = {
  title: '店铺管理',
  description: '店铺档案、平台授权与经营状态',
  entityLabel: '店铺',
  moduleKey: 'shop',
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: '店铺名称', value: 'name' },
    { label: '店铺编码', value: 'code' },
    { label: 'SellerID', value: 'sellerId' },
  ],
  keywordPlaceholder: '搜索店铺名称 / 编码 / SellerID',
  filters: [
    { param: 'platform', label: '平台', type: 'select', options: platformOptions, width: 130 },
    { param: 'region', label: '区域', type: 'select', options: regionOptions, width: 110 },
    { param: 'country', label: '国家', type: 'select', options: countryOptions, width: 110 },
    { param: 'level', label: '店铺等级', type: 'select', options: levelOptions, width: 110 },
    { param: 'shopStatus', label: '店铺状态', type: 'select', options: shopStatusOptions, width: 120 },
    { param: 'businessLine', label: '业务线', type: 'select', options: bizLineOptions, width: 110 },
    { param: 'brand', label: '所属品牌', type: 'select', options: brandOptions, width: 120 },
  ],
  columns: [
    { prop: 'name', label: '店铺名称', minWidth: 140 },
    { prop: 'code', label: '店铺编码', width: 100 },
    { prop: 'sellerId', label: 'SellerID', width: 150 },
    { prop: 'platform', label: '平台', width: 100 },
    { prop: 'region', label: '区域', width: 70 },
    { prop: 'country', label: '国家', width: 80 },
    { prop: 'level', label: '店铺等级', width: 80, align: 'center' },
    { prop: 'healthRating', label: '账户健康评级', width: 110, slot: 'col-healthRating' },
    { prop: 'healthScore', label: '账户健康分数', width: 105, align: 'right' },
    { prop: 'shopStatus', label: '店铺状态', width: 90, slot: 'col-shopStatus' },
    { prop: 'progress', label: '处理进度', width: 90 },
    { prop: 'businessLine', label: '业务线', width: 80 },
    { prop: 'brand', label: '所属品牌', width: 100 },
    { prop: 'amazonRecord', label: '亚马逊备案', width: 100 },
    { prop: 'salesEntity', label: '销售主体', width: 110 },
    { prop: 'registerEntity', label: '注册主体', width: 110 },
    { prop: 'warehouse', label: '关联仓库', width: 130 },
    { prop: 'authStatus', label: '授权状态', width: 90 },
    { prop: 'updatedAt', label: '更新时间', width: 150, format: 'datetime' },
    { prop: 'updatedBy', label: '更新人', width: 80 },
  ],
  formGroups: [
    {
      title: '基本信息',
      fields: [
        { prop: 'name', label: '店铺名称', required: true, placeholder: '如 Starfitness-US' },
        { prop: 'code', label: '店铺编码', placeholder: '如 AZ123456', disabledOnEdit: true },
        { prop: 'sellerId', label: 'SellerID', placeholder: '平台卖家ID，授权后回写' },
        { prop: 'platform', label: '平台', type: 'select', options: platformOptions, required: true },
        { prop: 'region', label: '区域', type: 'select', options: regionOptions },
        { prop: 'country', label: '国家', type: 'select', options: countryOptions },
      ],
    },
    {
      title: '经营信息',
      fields: [
        { prop: 'level', label: '店铺等级', type: 'select', options: levelOptions },
        { prop: 'shopStatus', label: '店铺状态', type: 'select', options: shopStatusOptions },
        { prop: 'businessLine', label: '业务线', type: 'select', options: bizLineOptions },
        { prop: 'brand', label: '所属品牌', type: 'select', options: brandOptions },
        { prop: 'amazonRecord', label: '亚马逊备案', type: 'select', options: recordOptions },
        { prop: 'progress', label: '处理进度' },
      ],
    },
    {
      title: '主体与仓库',
      fields: [
        { prop: 'salesEntity', label: '销售主体', type: 'select', options: entityOptions },
        { prop: 'registerEntity', label: '注册主体', type: 'select', options: entityOptions },
        { prop: 'warehouse', label: '关联仓库', type: 'select', options: warehouseOptions, full: true },
      ],
    },
  ],
  detailGroups: [],
  dialogWidth: 720,
  createDefaults: { healthRating: 'GOOD', healthScore: 700, authStatus: '未授权', progress: '正常运营' },
  deleteMessage: '确定删除该店铺吗？删除后该店铺的商品关联与授权信息将一并失效，此操作不可恢复。',
}
</script>
