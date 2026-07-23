<template>
  <CrudPage ref="crudRef" :config="config" :api="goodsApi">
    <template #col-saleStatus="{ row }">
      <StatusBadge :type="row.saleStatus === '在售' ? 'success' : 'info'" :label="row.saleStatus" />
    </template>
    <template #col-price="{ row }">
      <span class="font-medium">${{ row.price.toFixed(2) }}</span>
    </template>
    <template #col-salePrice="{ row }">
      <span v-if="row.salePrice !== null">${{ row.salePrice.toFixed(2) }}</span>
      <span v-else>-</span>
    </template>
    <template #extra-operations="{ row }">
      <span class="op-btn" @click="handleLink(row)">
        {{ row.linkStatus === '已关联' ? '解除关联' : '关联' }}
      </span>
      <span class="op-btn" @click="handleSetOwner(row)">设置负责人</span>
    </template>
  </CrudPage>
</template>

<script setup lang="ts">
import { ElMessage, ElMessageBox } from 'element-plus'
import { ref } from 'vue'
import CrudPage from '@/components/crud/CrudPage.vue'
import StatusBadge from '@/components/StatusBadge.vue'
import type { CrudPageConfig } from '@/components/crud/types'
import { goodsApi } from '@/mock'
import { brands, categories, shops, users } from '@/mock/data'
import type { Goods } from '@/types'

const shopOptions = shops.map((s) => ({ label: s.name, value: s.name }))
const countryOptions = ['美国', '加拿大', '德国', '英国', '日本'].map((v) => ({ label: v, value: v }))
const channelOptions = [
  { label: 'FBA', value: 'FBA' },
  { label: 'FBM', value: 'FBM' },
]
const brandOptions = brands.map((b) => ({ label: b.name, value: b.name }))
const categoryOptions = categories.filter((c) => c.level === 1).map((c) => ({ label: c.name, value: c.name }))
const saleStatusOptions = [
  { label: '在售', value: '在售' },
  { label: '下架', value: '下架' },
]
const ownerOptions = users.map((u) => ({ label: u.realName, value: u.realName }))
const linkOptions = [
  { label: '已关联', value: '已关联' },
  { label: '未关联', value: '未关联' },
]

const crudRef = ref<InstanceType<typeof CrudPage>>()

const config: CrudPageConfig = {
  title: '商品管理',
  description: '平台在售商品，多数字段由平台同步',
  entityLabel: '商品',
  moduleKey: 'goods',
  hideCreate: true,
  hideEdit: true,
  hideDelete: true,
  hideStatusToggle: true,
  keywordOptions: [
    { label: '综合搜索', value: '' },
    { label: 'ASIN', value: 'asin' },
    { label: '销售SKU', value: 'sellerSku' },
    { label: '商品标题', value: 'title' },
  ],
  keywordPlaceholder: '搜索 ASIN / 销售SKU / 标题',
  filters: [
    { param: 'shop', label: '店铺', type: 'select', options: shopOptions, width: 160 },
    { param: 'country', label: '国家', type: 'select', options: countryOptions, width: 110 },
    { param: 'channel', label: '发货类型', type: 'select', options: channelOptions, width: 120 },
    { param: 'saleStatus', label: '状态', type: 'select', options: saleStatusOptions, width: 110 },
    { param: 'brand', label: '品牌', type: 'select', options: brandOptions, width: 120 },
    { param: 'category', label: '分类', type: 'select', options: categoryOptions, width: 120 },
    { param: 'salesOwner', label: '销售负责人', type: 'select', options: ownerOptions, width: 130 },
    { param: 'linkStatus', label: '关联状态', type: 'select', options: linkOptions, width: 120 },
  ],
  columns: [
    { prop: 'image', label: '图片', width: 60, format: 'image' },
    { prop: 'asin', label: 'ASIN', width: 120 },
    { prop: 'parentAsin', label: '父ASIN', width: 120 },
    { prop: 'sellerSku', label: '销售SKU', width: 140 },
    { prop: 'saleStatus', label: '状态', width: 80, slot: 'col-saleStatus' },
    { prop: 'fnsku', label: 'FNSKU', width: 120 },
    { prop: 'title', label: '商品标题', minWidth: 240 },
    { prop: 'shop', label: '店铺', width: 130 },
    { prop: 'country', label: '国家', width: 80 },
    { prop: 'channel', label: '配送渠道', width: 90 },
    { prop: 'skuName', label: 'SKU/中文品名', width: 160 },
    { prop: 'brand', label: '品牌', width: 100 },
    { prop: 'category', label: '分类', width: 100 },
    { prop: 'price', label: '单价', width: 90, align: 'right', slot: 'col-price' },
    { prop: 'salePrice', label: '优惠价', width: 90, align: 'right', slot: 'col-salePrice' },
    { prop: 'salesRank', label: '销售排名', width: 170 },
    { prop: 'rating', label: '星级评分', width: 90, align: 'center' },
    { prop: 'salesOwner', label: '销售负责人', width: 100 },
    { prop: 'createdAt', label: '创建时间', width: 120, format: 'date' },
    { prop: 'updatedAt', label: '最近更新时间', width: 150, format: 'datetime' },
  ],
  formGroups: [],
  detailGroups: [],
  operationWidth: 220,
}

async function handleLink(row: Goods) {
  const toLink = row.linkStatus !== '已关联'
  if (!toLink) {
    const ok = await ElMessageBox.confirm('确定解除该商品与本地 SKU 的关联吗？', '解除关联', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }).catch(() => false)
    if (!ok) return
  }
  await goodsApi.update(row.id, {
    linkStatus: toLink ? '已关联' : '未关联',
    skuName: toLink ? row.skuName || '待选择本地 SKU' : '',
  } as Partial<Goods>)
  ElMessage.success(toLink ? '已关联本地商品' : '已解除关联')
  crudRef.value?.loadData()
}

function handleSetOwner(row: Goods) {
  ElMessageBox.prompt('请输入销售负责人姓名', '设置负责人', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    inputValue: row.salesOwner,
  })
    .then(async ({ value }) => {
      await goodsApi.update(row.id, { salesOwner: value } as Partial<Goods>)
      ElMessage.success('已设置负责人')
      crudRef.value?.loadData()
    })
    .catch(() => undefined)
}
</script>
