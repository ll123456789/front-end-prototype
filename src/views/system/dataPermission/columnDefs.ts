import type { DataPermTabKey } from '@/mock/dataPermOrgApi'

export interface TransferColumn {
  prop: string
  label: string
  minWidth?: number
}

export const TRANSFER_COLUMNS: Record<DataPermTabKey, TransferColumn[]> = {
  shop: [
    { prop: 'platform', label: '平台', minWidth: 100 },
    { prop: 'name', label: '店铺', minWidth: 130 },
    { prop: 'region', label: '市场', minWidth: 80 },
    { prop: 'country', label: '国家', minWidth: 70 },
    { prop: 'salesEntity', label: '销售组织', minWidth: 120 },
  ],
  product: [
    { prop: 'sku', label: 'SKU', minWidth: 110 },
    { prop: 'nameCn', label: '中文品名', minWidth: 140 },
    { prop: 'category', label: '分类', minWidth: 90 },
    { prop: 'brand', label: '品牌', minWidth: 80 },
  ],
  warehouse: [
    { prop: 'code', label: '仓库编码', minWidth: 110 },
    { prop: 'name', label: '仓库名称', minWidth: 140 },
    { prop: 'supplier', label: '关联供应商', minWidth: 120 },
    { prop: 'owner', label: '负责人', minWidth: 80 },
  ],
  supplier: [
    { prop: 'code', label: '供应商编码', minWidth: 110 },
    { prop: 'fullName', label: '供应商全称', minWidth: 160 },
    { prop: 'shortName', label: '简称', minWidth: 90 },
    { prop: 'buyer', label: '采购负责人', minWidth: 90 },
  ],
  document: [
    { prop: 'code', label: '单据编码', minWidth: 90 },
    { prop: 'name', label: '单据类型', minWidth: 140 },
  ],
}

export const TRANSFER_SEARCH_PLACEHOLDER: Record<DataPermTabKey, string> = {
  shop: '搜索店铺',
  product: '搜索产品',
  warehouse: '搜索仓库',
  supplier: '搜索供应商',
  document: '搜索单据',
}
