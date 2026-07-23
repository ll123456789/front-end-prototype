import type { DataPermConfig, DataPermScope } from '@/types'

export interface DataPermTabDef {
  key: keyof DataPermConfig
  label: string
  scopeLabels: [string, string, string]
}

export const DATA_PERM_TABS: DataPermTabDef[] = [
  { key: 'shop', label: '店铺权限', scopeLabels: ['全部可见', '仅负责店铺可见', '指定店铺'] },
  { key: 'product', label: '产品权限', scopeLabels: ['全部可见', '仅负责产品可见', '指定产品'] },
  { key: 'warehouse', label: '仓库权限', scopeLabels: ['全部可见', '仅负责仓库可见', '指定仓库'] },
  { key: 'supplier', label: '供应商权限', scopeLabels: ['全部可见', '仅负责供应商可见', '指定供应商'] },
  { key: 'document', label: '单据权限', scopeLabels: ['全部可见', '仅本人单据可见', '指定单据类型'] },
]

export function defaultDataPermConfig(): DataPermConfig {
  const tab = (): { scope: DataPermScope; selectedIds: number[] } => ({
    scope: 'all',
    selectedIds: [],
  })
  return {
    shop: tab(),
    product: tab(),
    warehouse: tab(),
    supplier: tab(),
    document: tab(),
  }
}

/** 单据类型 mock */
export const DOCUMENT_TYPES = [
  { id: 1, name: '采购订单', code: 'PO' },
  { id: 2, name: '采购对账单', code: 'PR' },
  { id: 3, name: '销售订单', code: 'SO' },
  { id: 4, name: '入库单', code: 'IN' },
  { id: 5, name: '出库单', code: 'OUT' },
  { id: 6, name: '物流对账单', code: 'LR' },
  { id: 7, name: '调拨单', code: 'TR' },
  { id: 8, name: '盘点单', code: 'ST' },
]
