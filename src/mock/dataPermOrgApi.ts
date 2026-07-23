import { defaultDataPermConfig, DOCUMENT_TYPES } from '@/constants/dataPermission'
import type { DataPermConfig, DataPermission, ListParams } from '@/types'
import { dataPermissions, products, shops, suppliers, warehouses } from './data'

const DELAY = 300
function delay<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), DELAY))
}

function ensureConfig(rule: DataPermission): DataPermConfig {
  if (!rule.permConfig) {
    rule.permConfig = defaultDataPermConfig()
  }
  return rule.permConfig
}

export interface TransferItem {
  id: number
  [key: string]: string | number
}

export interface TransferListParams extends ListParams {
  excludeIds?: number[]
  platform?: string
  country?: string
}

function filterItems(
  items: TransferItem[],
  params: TransferListParams,
  searchFields: string[],
): TransferItem[] {
  let result = [...items]
  const exclude = new Set(params.excludeIds ?? [])
  result = result.filter((i) => !exclude.has(i.id))

  const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
  if (keyword) {
    result = result.filter((i) =>
      searchFields.some((f) => String(i[f] ?? '').toLowerCase().includes(keyword)),
    )
  }
  if (params.platform && params.platform !== 'all') {
    result = result.filter((i) => i.platform === params.platform)
  }
  if (params.country && params.country !== 'all') {
    result = result.filter((i) => i.country === params.country)
  }
  return result
}

function paginate<T>(items: T[], page = 1, pageSize = 20) {
  const start = (page - 1) * pageSize
  return {
    list: items.slice(start, start + pageSize),
    total: items.length,
    page,
    pageSize,
  }
}

const shopItems: TransferItem[] = shops.map((s) => ({
  id: s.id,
  platform: s.platform,
  name: s.name,
  region: s.region,
  country: s.country,
  salesEntity: s.salesEntity,
}))

const productItems: TransferItem[] = products.slice(0, 30).map((p) => ({
  id: p.id,
  sku: p.sku,
  nameCn: p.nameCn,
  category: p.category,
  brand: p.brand,
}))

const warehouseItems: TransferItem[] = warehouses.map((w) => ({
  id: w.id,
  name: w.name,
  code: w.code,
  supplier: w.supplier,
  owner: w.owner,
}))

const supplierItems: TransferItem[] = suppliers.map((s) => ({
  id: s.id,
  code: s.code,
  fullName: s.fullName,
  shortName: s.shortName,
  buyer: s.buyer,
}))

const documentItems: TransferItem[] = DOCUMENT_TYPES.map((d) => ({
  id: d.id,
  name: d.name,
  code: d.code,
}))

const datasetMap = {
  shop: shopItems,
  product: productItems,
  warehouse: warehouseItems,
  supplier: supplierItems,
  document: documentItems,
} as const

const searchFieldsMap = {
  shop: ['name', 'platform', 'country', 'salesEntity'],
  product: ['sku', 'nameCn', 'category'],
  warehouse: ['name', 'code', 'supplier'],
  supplier: ['fullName', 'shortName', 'code'],
  document: ['name', 'code'],
} as const

export type DataPermTabKey = keyof typeof datasetMap

export const dataPermOrgApi = {
  getConfig(ruleId: number) {
    const rule = dataPermissions.find((r) => r.id === ruleId)
    if (!rule) return Promise.reject(new Error('规则不存在'))
    return delay(JSON.parse(JSON.stringify(ensureConfig(rule))))
  },

  saveConfig(ruleId: number, config: DataPermConfig) {
    const rule = dataPermissions.find((r) => r.id === ruleId)
    if (!rule) return Promise.reject(new Error('规则不存在'))
    rule.permConfig = JSON.parse(JSON.stringify(config))
    rule.updatedAt = new Date().toISOString()
    return delay(rule.permConfig)
  },

  listAvailable(tab: DataPermTabKey, params: TransferListParams = {}) {
    const items = datasetMap[tab]
    const fields = searchFieldsMap[tab]
    const filtered = filterItems(items, params, [...fields])
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    return delay(paginate(filtered, page, pageSize))
  },

  listSelected(tab: DataPermTabKey, selectedIds: number[], params: TransferListParams = {}) {
    const items = datasetMap[tab].filter((i) => selectedIds.includes(i.id))
    const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
    let filtered = items
    if (keyword) {
      const fields = searchFieldsMap[tab]
      filtered = items.filter((i) =>
        fields.some((f) => String(i[f] ?? '').toLowerCase().includes(keyword)),
      )
    }
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    return delay(paginate(filtered, page, pageSize))
  },

  getShopFilterOptions() {
    const platforms = [...new Set(shops.map((s) => s.platform))]
    const countries = [...new Set(shops.map((s) => s.country))]
    return delay({ platforms, countries })
  },
}

// 初始化：管理层规则预设指定店铺
const mgmtRule = dataPermissions.find((r) => r.name === '管理层数据权限')
if (mgmtRule) {
  const cfg = ensureConfig(mgmtRule)
  cfg.shop.scope = 'specified'
  cfg.shop.selectedIds = shops.slice(0, 5).map((s) => s.id)
}
