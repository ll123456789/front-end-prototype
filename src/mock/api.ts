import type { BaseEntity, ListParams, ListResult } from '@/types'

/** 模拟网络延迟 */
const DELAY = 300
function delay<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), DELAY))
}

export interface CrudApiConfig<T> {
  /** 关键词模糊匹配字段列表 */
  keywordFields?: (keyof T)[]
  /** 精确匹配筛选字段：参数名 -> 实体字段名 */
  filterFields?: Record<string, keyof T>
  /** 日期范围筛选所作用的字段，默认 createdAt */
  dateField?: keyof T
  /** 数值区间：参数前缀（min/max 后接首字母大写）-> 实体字段 */
  rangeFields?: { price?: keyof T; stock?: keyof T }
}

export interface CrudApi<T extends BaseEntity> {
  list(params?: ListParams): Promise<ListResult<T>>
  getById(id: number): Promise<T | undefined>
  create(payload: Omit<T, 'id' | 'createdAt'> & Partial<Pick<T, 'createdAt'>>): Promise<T>
  update(id: number, payload: Partial<T>): Promise<T>
  remove(id: number): Promise<void>
  toggleStatus(id: number): Promise<T>
  setDocStatus?(id: number, docStatus: string): Promise<T>
  /** 直接访问底层数据（部门树等场景使用） */
  raw(): T[]
}

/**
 * 通用 Mock CRUD 工厂：接收数据集与搜索配置，
 * 生成带筛选 / 分页 / 延迟模拟的完整接口。
 */
export function createCrudApi<T extends BaseEntity>(
  dataset: T[],
  config: CrudApiConfig<T> = {},
): CrudApi<T> {
  const { keywordFields = [], filterFields = {}, dateField = 'createdAt' as keyof T, rangeFields = {} } = config

  let nextId = dataset.reduce((max, item) => Math.max(max, item.id), 0) + 1

  function applyFilters(params: ListParams): T[] {
    let result = [...dataset]

    // 关键词模糊搜索（keywordField 指定时只搜该字段，否则搜全部配置字段）
    const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
    if (keyword && keywordFields.length) {
      const kwField = params.keywordField as keyof T | undefined
      const fields = kwField && keywordFields.includes(kwField) ? [kwField] : keywordFields
      result = result.filter((item) =>
        fields.some((f) => String(item[f] ?? '').toLowerCase().includes(keyword)),
      )
    }

    // 精确字段筛选（category/type/region/org/role/dictCode/platform/status 等）
    // 数组字段按「包含」匹配，其余按精确相等
    for (const [param, field] of Object.entries(filterFields)) {
      const value = params[param]
      if (value !== undefined && value !== null && value !== '' && value !== 'all') {
        result = result.filter((item) => {
          const fieldVal = item[field]
          if (Array.isArray(fieldVal)) {
            return fieldVal.map(String).includes(String(value))
          }
          return String(fieldVal) === String(value)
        })
      }
    }

    // 通用状态筛选
    if (params.status && params.status !== 'all') {
      result = result.filter((item) => item.status === params.status)
    }
    if (params.docStatus && params.docStatus !== 'all') {
      result = result.filter((item) => (item as Record<string, unknown>).docStatus === params.docStatus)
    }

    // 日期范围
    if (params.dateFrom) {
      const from = new Date(params.dateFrom).getTime()
      result = result.filter((item) => new Date(String(item[dateField])).getTime() >= from)
    }
    if (params.dateTo) {
      const to = new Date(params.dateTo).getTime() + 24 * 3600 * 1000 - 1
      result = result.filter((item) => new Date(String(item[dateField])).getTime() <= to)
    }

    // 数值区间
    if (rangeFields.price) {
      const f = rangeFields.price
      if (params.minPrice !== undefined && params.minPrice !== null) {
        result = result.filter((item) => Number(item[f]) >= Number(params.minPrice))
      }
      if (params.maxPrice !== undefined && params.maxPrice !== null) {
        result = result.filter((item) => Number(item[f]) <= Number(params.maxPrice))
      }
    }
    if (rangeFields.stock) {
      const f = rangeFields.stock
      if (params.minStock !== undefined && params.minStock !== null) {
        result = result.filter((item) => Number(item[f]) >= Number(params.minStock))
      }
      if (params.maxStock !== undefined && params.maxStock !== null) {
        result = result.filter((item) => Number(item[f]) <= Number(params.maxStock))
      }
    }

    return result
  }

  return {
    list(params: ListParams = {}) {
      const page = params.page ?? 1
      const pageSize = params.pageSize ?? 10
      const filtered = applyFilters(params)
      const start = (page - 1) * pageSize
      return delay({
        list: filtered.slice(start, start + pageSize),
        total: filtered.length,
        page,
        pageSize,
      })
    },

    getById(id: number) {
      return delay(dataset.find((item) => item.id === id))
    },

    create(payload) {
      const now = new Date().toISOString()
      const record = {
        ...payload,
        id: nextId++,
        createdAt: payload.createdAt ?? now,
        updatedAt: now,
        updatedBy: '系统管理员',
      } as unknown as T
      dataset.unshift(record)
      return delay(record)
    },

    update(id: number, payload: Partial<T>) {
      const index = dataset.findIndex((item) => item.id === id)
      if (index === -1) return Promise.reject(new Error('记录不存在'))
      dataset[index] = {
        ...dataset[index],
        ...payload,
        id,
        updatedAt: new Date().toISOString(),
        updatedBy: '系统管理员',
      }
      return delay(dataset[index])
    },

    remove(id: number) {
      const index = dataset.findIndex((item) => item.id === id)
      if (index !== -1) dataset.splice(index, 1)
      return delay(undefined)
    },

    toggleStatus(id: number) {
      const item = dataset.find((it) => it.id === id)
      if (!item) return Promise.reject(new Error('记录不存在'))
      item.status = item.status === 'enabled' ? 'disabled' : 'enabled'
      return delay(item)
    },

    setDocStatus(id: number, docStatus: string) {
      const item = dataset.find((it) => it.id === id)
      if (!item) return Promise.reject(new Error('记录不存在'))
      ;(item as Record<string, unknown>).docStatus = docStatus
      return delay(item)
    },

    raw() {
      return dataset
    },
  }
}
