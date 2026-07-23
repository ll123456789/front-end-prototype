/** 功能权限模块与子项定义 */
export interface PermissionItem {
  key: string
  label: string
}

export interface PermissionModule {
  key: string
  label: string
  groups: {
    label: string
    items: PermissionItem[]
  }[]
}

export const PERMISSION_MODULES: PermissionModule[] = [
  {
    key: 'settings',
    label: '设置',
    groups: [
      {
        label: '用户管理',
        items: [
          { key: 'user:view', label: '查看' },
          { key: 'user:edit', label: '新增/编辑/删除用户' },
          { key: 'user:resetPwd', label: '重置密码' },
          { key: 'user:toggle', label: '启用/停用' },
          { key: 'user:handover', label: '交接负责人' },
          { key: 'user:changeDept', label: '调整部门' },
          { key: 'user:assignRole', label: '分配角色' },
          { key: 'user:assignDataPerm', label: '分配数据权限' },
          { key: 'user:authLingxing', label: '授权领星' },
        ],
      },
      {
        label: '部门管理',
        items: [
          { key: 'dept:view', label: '查看' },
          { key: 'dept:edit', label: '新增/编辑/删除部门' },
          { key: 'dept:assignUser', label: '分配/移除用户' },
          { key: 'dept:setLeader', label: '设置/移除主管' },
        ],
      },
      {
        label: '角色管理',
        items: [
          { key: 'role:view', label: '查看' },
          { key: 'role:edit', label: '新增/编辑/删除角色' },
          { key: 'role:assignUser', label: '分配/移除用户' },
          { key: 'role:editPerm', label: '编辑权限' },
        ],
      },
    ],
  },
  {
    key: 'product',
    label: '产品',
    groups: [
      {
        label: '产品资料',
        items: [
          { key: 'product:view', label: '查看' },
          { key: 'product:edit', label: '新增/编辑/删除' },
          { key: 'product:export', label: '导出' },
        ],
      },
      {
        label: 'SPU 管理',
        items: [
          { key: 'spu:view', label: '查看' },
          { key: 'spu:edit', label: '新增/编辑/删除' },
        ],
      },
    ],
  },
  {
    key: 'purchase',
    label: '采购',
    groups: [
      {
        label: '供应商资料',
        items: [
          { key: 'supplier:view', label: '查看' },
          { key: 'supplier:edit', label: '新增/编辑/删除' },
        ],
      },
      {
        label: '采购对账',
        items: [
          { key: 'purchaseReconcile:view', label: '查看' },
          { key: 'purchaseReconcile:edit', label: '编辑/审核' },
        ],
      },
    ],
  },
  {
    key: 'logistics',
    label: '物流',
    groups: [
      {
        label: '物流商资料',
        items: [
          { key: 'logistics:view', label: '查看' },
          { key: 'logistics:edit', label: '新增/编辑/删除' },
        ],
      },
      {
        label: '物流对账',
        items: [
          { key: 'logisticsReconcile:view', label: '查看' },
          { key: 'logisticsReconcile:edit', label: '编辑/审核' },
        ],
      },
    ],
  },
  {
    key: 'finance',
    label: '财务',
    groups: [
      {
        label: '公司主体',
        items: [
          { key: 'company:view', label: '查看' },
          { key: 'company:edit', label: '新增/编辑/删除' },
        ],
      },
      {
        label: '银行信息',
        items: [
          { key: 'bank:view', label: '查看' },
          { key: 'bank:edit', label: '新增/编辑/删除' },
        ],
      },
    ],
  },
]

/** 字段权限项 */
export interface FieldPermissionItem {
  key: string
  label: string
}

export const FIELD_PERMISSION_ITEMS: FieldPermissionItem[] = [
  { key: 'supplierName', label: '供应商名称' },
  { key: 'purchaseCost', label: '采购成本' },
  { key: 'inventoryCost', label: '库存成本' },
  { key: 'logisticsFee', label: '物流费用' },
]

/** 收集模块下全部 permission key */
export function allPermissionKeys(moduleKey: string): string[] {
  const mod = PERMISSION_MODULES.find((m) => m.key === moduleKey)
  if (!mod) return []
  return mod.groups.flatMap((g) => g.items.map((i) => i.key))
}

export function allPermissionKeysGlobal(): string[] {
  return PERMISSION_MODULES.flatMap((m) => allPermissionKeys(m.key))
}

/** 默认功能权限（子管理员全开） */
export function defaultFuncPermissions(all = false): Record<string, boolean> {
  const keys = allPermissionKeysGlobal()
  return Object.fromEntries(keys.map((k) => [k, all]))
}

/** 默认字段权限 */
export function defaultFieldPermissions(): Record<string, 'visible' | 'hidden'> {
  return Object.fromEntries(FIELD_PERMISSION_ITEMS.map((f) => [f.key, 'visible']))
}

/** 数据权限可见范围 */
export type DataPermItemScope = 'all' | 'owned'

/** 数据权限子项 */
export interface DataPermItem {
  key: string
  label: string
}

/** 数据权限模块分组 */
export interface DataPermModule {
  key: string
  label: string
  items: DataPermItem[]
}

/** 数据权限子 Tab */
export interface DataPermTab {
  key: string
  label: string
  modules: DataPermModule[]
}

export const DATA_PERMISSION_TABS: DataPermTab[] = [
  {
    key: 'sku',
    label: 'SKU数据权限',
    modules: [
      {
        key: 'base',
        label: 'SKU',
        items: [
          { key: 'skuInfo', label: 'SKU资料' },
          { key: 'skuCost', label: 'SKU成本' },
          { key: 'skuInventory', label: 'SKU库存' },
        ],
      },
    ],
  },
  {
    key: 'document',
    label: '单据数据权限',
    modules: [
      {
        key: 'warehouse',
        label: '仓库',
        items: [
          { key: 'receipt', label: '收货单' },
          { key: 'qc', label: '质检单' },
          { key: 'costSupplement', label: '成本补录单' },
          { key: 'inbound', label: '入库单' },
          { key: 'outbound', label: '出库单' },
          { key: 'processing', label: '加工单' },
          { key: 'transfer', label: '调拨单' },
          { key: 'adjustment', label: '调整单' },
          { key: 'overseaInbound', label: '海外仓备货单' },
          { key: 'inventoryCheck', label: '盘点单' },
          { key: 'packingTask', label: '装箱任务' },
        ],
      },
      {
        key: 'fba',
        label: 'FBA',
        items: [
          { key: 'shipmentPlan', label: '发货计划' },
          { key: 'shipment', label: '发货单' },
        ],
      },
      {
        key: 'finance',
        label: '财务',
        items: [
          { key: 'paymentRequest', label: '请款单' },
          { key: 'collection', label: '收款单' },]
      }
    ],
  },
  {
    key: 'log',
    label: '全局日志数据权限',
    modules: [
      {
        key: 'operation',
        label: '日志',
        items: [
          { key: 'operation', label: '操作日志' },
          { key: 'login', label: '登录日志' },
          { key: 'system', label: '系统日志' },
        ],
      },
    ],
  },
  {
    key: 'listing',
    label: 'Listing数据权限',
    modules: [
      {
        key: 'listing',
        label: 'Listing',
        items: [
          { key: 'info', label: 'Listing资料' },
          { key: 'price', label: 'Listing价格' },
          { key: 'review', label: 'Listing评论' },
        ],
      },
    ],
  },
  {
    key: 'tool',
    label: '工具数据权限',
    modules: [
      {
        key: 'tool',
        label: '工具',
        items: [
          { key: 'erp', label: 'ERP工具' },
          { key: 'report', label: '报表工具' },
          { key: 'api', label: 'API接口' },
        ],
      },
    ],
  },
]

/** 收集数据权限全部 key */
export function allDataPermissionKeys(): string[] {
  return DATA_PERMISSION_TABS.flatMap((tab) =>
    tab.modules.flatMap((mod) => mod.items.map((item) => `${tab.key}:${item.key}`)),
  )
}

/** 默认数据权限（系统角色全部可见，其他仅权限人可见） */
export function defaultDataPermissions(all = false): Record<string, DataPermItemScope> {
  const keys = allDataPermissionKeys()
  return Object.fromEntries(keys.map((k) => [k, all ? 'all' : 'owned']))
}
