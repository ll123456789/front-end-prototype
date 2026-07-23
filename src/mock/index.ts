import { createCrudApi } from './api'
import {
  attributes,
  bankAccounts,
  bankFlows,
  brands,
  categories,
  companies,
  dataPermissions,
  departments,
  dictItems,
  exchangeRates,
  goodsList,
  logisticsChannels,
  logisticsList,
  logisticsPlans,
  logisticsReconciles,
  products,
  purchaseReconciles,
  purchaseRequisitions,
  roles,
  shops,
  spus,
  suppliers,
  users,
  warehouses,
} from './data'

export const productApi = createCrudApi(products, {
  keywordFields: ['sku', 'nameCn', 'materialCode'],
  filterFields: {
    category: 'category',
    brand: 'brand',
    unit: 'unit',
    spu: 'spu',
    owner: 'owner',
  },
})

export const spuApi = createCrudApi(spus, {
  keywordFields: ['spu', 'nameCn', 'nameEn'],
  filterFields: { category: 'category', brand: 'brand', owner: 'owner', bizStatus: 'bizStatus' },
})

export const brandApi = createCrudApi(brands, {
  keywordFields: ['name', 'code', 'domain'],
})

export const categoryApi = createCrudApi(categories, {
  keywordFields: ['name', 'code'],
  filterFields: { type: 'level' },
})

export const attributeApi = createCrudApi(attributes, {
  keywordFields: ['name'],
})

export const goodsApi = createCrudApi(goodsList, {
  keywordFields: ['asin', 'sellerSku', 'title', 'skuName'],
  filterFields: {
    shop: 'shop',
    country: 'country',
    channel: 'channel',
    brand: 'brand',
    category: 'category',
    saleStatus: 'saleStatus',
    salesOwner: 'salesOwner',
    linkStatus: 'linkStatus',
  },
})

export const userApi = createCrudApi(users, {
  keywordFields: ['username', 'realName', 'phone', 'email'],
  filterFields: { role: 'role', dept: 'dept', status: 'status' },
})

export const departmentApi = createCrudApi(departments, {
  keywordFields: ['name', 'leader'],
  filterFields: { leader: 'leader' },
})

export const roleApi = createCrudApi(roles, {
  keywordFields: ['name', 'description'],
})

export const dataPermissionApi = createCrudApi(dataPermissions, {
  keywordFields: ['name', 'members', 'description'],
})

export const shopApi = createCrudApi(shops, {
  keywordFields: ['name', 'code', 'sellerId'],
  filterFields: {
    platform: 'platform',
    region: 'region',
    country: 'country',
    level: 'level',
    shopStatus: 'shopStatus',
    businessLine: 'businessLine',
    brand: 'brand',
  },
})

export const companyApi = createCrudApi(companies, {
  keywordFields: ['code', 'fullName', 'shortName', 'nameEn'],
})

export const bankAccountApi = createCrudApi(bankAccounts, {
  keywordFields: ['code', 'accountName', 'accountNo', 'bankName'],
  filterFields: {
    currency: 'currency',
    accountType: 'accountType',
    accountCategory: 'accountCategory',
  },
})

export const bankFlowApi = createCrudApi(bankFlows, {
  keywordFields: ['flowNo', 'relatedNo', 'bankCode', 'accountName', 'accountNo'],
  filterFields: {
    bankCode: 'bankCode',
    docType: 'docType',
    txType: 'txType',
  },
  dateField: 'txDate',
})

export const exchangeRateApi = createCrudApi(exchangeRates, {
  keywordFields: ['currency'],
  filterFields: { currency: 'currency' },
  dateField: 'rateDate',
})

export const purchaseReconcileApi = createCrudApi(purchaseReconciles, {
  keywordFields: ['billNo', 'purchaseEntity', 'supplierName', 'invoiceNo'],
  filterFields: {
    purchaseEntity: 'purchaseEntity',
    supplierName: 'supplierName',
    docStatus: 'docStatus',
  },
})

export const purchaseRequisitionApi = createCrudApi(purchaseRequisitions, {
  keywordFields: ['billNo', 'applyReason', 'docOwner', 'buyer'],
  filterFields: {
    docOwner: 'docOwner',
    buyer: 'buyer',
    docStatus: 'docStatus',
  },
})

export const supplierApi = createCrudApi(suppliers, {
  keywordFields: ['code', 'fullName', 'shortName'],
  filterFields: {
    cooperation: 'cooperation',
    changeStatus: 'changeStatus',
    buyer: 'buyer',
  },
})

export const logisticsApi = createCrudApi(logisticsList, {
  keywordFields: ['code', 'fullName', 'shortName'],
  filterFields: { cooperation: 'cooperation', owner: 'owner', trackPlatform: 'trackPlatform' },
})

export const logisticsChannelApi = createCrudApi(logisticsChannels, {
  keywordFields: ['name', 'description'],
  filterFields: { status: 'status' },
})

export const logisticsPlanApi = createCrudApi(logisticsPlans, {
  keywordFields: ['code', 'name', 'provider', 'channel'],
  filterFields: {
    transportMode: 'transportMode',
    channel: 'channel',
    taxInclusive: 'taxInclusive',
    origins: 'origins',
    destinations: 'destinations',
  },
})

export const logisticsReconcileApi = createCrudApi(logisticsReconciles, {
  keywordFields: ['billNo', 'purchaseEntity', 'logisticsProvider', 'invoiceNo'],
  filterFields: {
    purchaseEntity: 'purchaseEntity',
    logisticsProvider: 'logisticsProvider',
    docStatus: 'docStatus',
  },
})

export const warehouseApi = createCrudApi(warehouses, {
  keywordFields: ['name', 'code'],
  filterFields: { supplier: 'supplier', owner: 'owner' },
})

export const dictApi = createCrudApi(dictItems, {
  keywordFields: ['dictCode', 'dictName', 'itemName', 'itemCode'],
  filterFields: { dictCode: 'dictCode' },
})

/* 采购成本看板：直接暴露底层数据 + 查询辅助方法（不做通用 CRUD） */
import { purchaseCostDashboardRows } from './data'
import type {
  CostCycle,
  CostDimension,
  CostMetric,
  PurchaseCostDashboardRow,
  PurchaseCostTrendPoint,
} from '@/types'

function reaggregate(
  row: PurchaseCostDashboardRow,
  metric: CostMetric,
  cycle: CostCycle,
): PurchaseCostDashboardRow {
  // 不同指标/周期下，趋势点的数值有不同解释
  // 简化为：单价指标沿用原趋势；数量 / 均价则按周期取不同长度并缩放数值范围
  const pointCount = TREND_BY_CYCLE[cycle]
  const trend = row.trend.slice(-pointCount)
  const scaled = trend.map((p, idx) => {
    let value = p.value
    if (metric === 'qty') value = Math.round(80 + ((p.value * 9) % 320) + idx * 6)
    else if (metric === 'avgPrice') value = Math.round((p.value * (0.97 + (idx % 3) * 0.02)) * 100) / 100
    return { label: p.label, value } as PurchaseCostTrendPoint
  })
  return { ...row, trend: scaled }
}

const TREND_BY_CYCLE: Record<CostCycle, number> = {
  day: 30,
  week: 12,
  month: 12,
  quarter: 8,
  year: 6,
}

/** 维度切换：SKU 直接用、SPU 按 SPU 编码聚合（这里把 dashboard 数据按 code 前缀归类） */
function toSpuRows(rows: PurchaseCostDashboardRow[]): PurchaseCostDashboardRow[] {
  const map = new Map<string, PurchaseCostDashboardRow[]>()
  for (const r of rows) {
    // 从 code 提取 SPU：MK-CASE-* → MK-CASE；B0FDxxx → B0FD
    const m = r.code.match(/^([A-Z0-9]{2,5})/)
    const key = m ? m[1] : r.code
    if (!map.has(key)) map.set(key, [])
    map.get(key)!.push(r)
  }
  const out: PurchaseCostDashboardRow[] = []
  let i = 0
  for (const [spuKey, list] of map) {
    i += 1
    // 趋势 = 成员趋势按 SPU 求均值
    const len = list[0].trend.length
    const trend: PurchaseCostTrendPoint[] = Array.from({ length: len }, (_, k) => {
      const v = list.reduce((s, x) => s + (x.trend[k]?.value ?? 0), 0) / list.length
      return { label: list[0].trend[k]?.label ?? '', value: Math.round(v * 100) / 100 }
    })
    // 最新成本 = 各成员供应商合并 + 去重
    const supplierMap = new Map<string, { supplierName: string; price: number; change: number; changePct: number; orderDate: string }>()
    for (const x of list) {
      for (const s of x.latest) {
        if (!supplierMap.has(s.supplierName)) supplierMap.set(s.supplierName, { ...s })
        else {
          const cur = supplierMap.get(s.supplierName)!
          if (s.orderDate > cur.orderDate) supplierMap.set(s.supplierName, { ...s })
        }
      }
    }
    out.push({
      id: `SPU-${spuKey}`,
      colorKey: spuKey,
      dimension: 'spu' as const,
      code: `SPU-${spuKey}`,
      name: `${list[0].name.split(/[\u4e00-\u9fa5]/)[0] || spuKey}系列 · ${list.length} 个 SKU`,
      buyer: list[0].buyer,
      category: list[0].category,
      brand: list[0].brand,
      latest: [...supplierMap.values()].slice(0, 4),
      trend,
    })
  }
  return out
}

export interface PurchaseCostQuery {
  dimension: CostDimension
  metric: CostMetric
  cycle: CostCycle
  keyword?: string
  buyer?: string
  category?: string
  brand?: string
  dateFrom?: string
  dateTo?: string
}

export const purchaseCostDashboardApi = {
  raw: () => purchaseCostDashboardRows,
  list(query: PurchaseCostQuery) {
    let rows: PurchaseCostDashboardRow[] = query.dimension === 'spu' ? toSpuRows(purchaseCostDashboardRows) : purchaseCostDashboardRows
    const kw = (query.keyword ?? '').trim().toLowerCase()
    if (kw) rows = rows.filter((r) => r.code.toLowerCase().includes(kw) || r.name.toLowerCase().includes(kw))
    if (query.buyer) rows = rows.filter((r) => r.buyer === query.buyer)
    if (query.category) rows = rows.filter((r) => r.category === query.category)
    if (query.brand) rows = rows.filter((r) => r.brand === query.brand)
    rows = rows.map((r) => reaggregate(r, query.metric, query.cycle))
    return rows
  },
  // 用于筛选下拉
  buyers(): string[] {
    return [...new Set(purchaseCostDashboardRows.map((r) => r.buyer))]
  },
  categories(): string[] {
    return [...new Set(purchaseCostDashboardRows.map((r) => r.category))]
  },
  brands(): string[] {
    return [...new Set(purchaseCostDashboardRows.map((r) => r.brand))]
  },
}

export { orgApi } from './orgApi'
export { roleOrgApi } from './roleOrgApi'
export { dataPermOrgApi } from './dataPermOrgApi'
