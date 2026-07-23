/** 通用使用状态 */
export type EnableStatus = 'enabled' | 'disabled'

/** 度量单位制 */
export type UnitSystem = 'METRIC' | 'IMPERIAL'

/** 所有主数据实体的公共字段 */
export interface BaseEntity {
  id: number
  status: EnableStatus
  createdAt: string
  updatedAt?: string
  updatedBy?: string
  remark?: string
}

/** 供应商报价（SKU 采购信息子表） */
export interface SupplierQuote {
  /** 供应商名称（引用供应商主数据） */
  supplierName: string
  /** 供应商代码（选择供应商后系统带出，快照存储） */
  supplierCode: string
  /** 是否含税：Y=是 / N=否 */
  taxIncluded: string
  /** 币种 */
  currency: string
  /** 税率（%） */
  taxRate: number | null
  /** 不含税单价 */
  priceExclTax: number | null
  /** 不含税单价币种 */
  priceCurrency: string
  /** 交期（天） */
  leadTime: number | null
}

/** 合规认证记录（SKU 合规认证子表） */
export interface Certification {
  /** 认证类型 */
  certType: string
  /** 认证机构 */
  certOrg: string
  /** 国家 */
  country: string
  /** 申请公司 */
  applyCompany: string
  /** 测试时间 YYYY-MM-DD */
  testDate: string
  /** 发布时间 YYYY-MM-DD */
  publishDate: string
  /** 证书编号 */
  certNo: string
  /** 附件（文件名） */
  attachment: string
}

/** SKU（产品资料） */
export interface Product extends BaseEntity {
  image?: string
  sku: string
  spu: string
  nameCn: string
  materialCode: string
  nameEn: string
  category: string
  unit: string
  brand: string
  material: string
  developer: string
  usage: string
  owner: string
  attachment: string
  unitSystem: UnitSystem
  netWeight: number
  netWeightUnit: string
  boxNetWeight: number
  boxNetWeightUnit: string
  grossWeight: number
  grossWeightUnit: string
  boxGrossWeight: number
  boxGrossWeightUnit: string
  sizeL: number
  sizeW: number
  sizeH: number
  boxQty: number
  packL: number
  packW: number
  packH: number
  boxL: number
  boxW: number
  boxH: number
  /** 单据状态：draft=草稿（暂存）/ submitted=已提交 */
  docStatus?: 'draft' | 'submitted'

  // ---- 采购信息 ----
  /** 采购参考交期（天） */
  purchaseLeadTime?: number | null
  /** 采购参考成本 */
  purchaseCost?: number | null
  /** 采购参考成本币种 */
  purchaseCostCurrency?: string
  /** 采购负责人（引用系统用户） */
  purchaseOwner?: string
  /** 采购备注 */
  purchaseRemark?: string
  /** 供应商报价子表 */
  supplierQuotes?: SupplierQuote[]

  // ---- 物流信息（报关） ----
  /** 中文报关名 */
  customsNameCn?: string
  /** 英文报关名 */
  customsNameEn?: string
  /** 报关材质 */
  customsMaterial?: string
  /** 报关用途 */
  customsUsage?: string
  /** 报关 HSCODE */
  hsCode?: string
  /** 报关单价 */
  customsPrice?: number | null
  /** 报关单价币种 */
  customsPriceCurrency?: string
  /** 货物属性 */
  cargoAttribute?: string
  /** 报关单位 */
  customsUnit?: string
  /** 报关型号 */
  customsModel?: string
  /** 品牌类型 */
  brandType?: string
  /** 原产地（地区） */
  originPlace?: string
  /** 境内货源地 */
  domesticSource?: string
  /** 出口享惠情况 */
  exportBenefit?: string
  /** 征免 */
  taxExemption?: string
  /** 其他申报要素 */
  otherDeclareElements?: string
  /** 物流负责人（引用系统用户） */
  logisticsOwner?: string

  // ---- 物流信息（清关） ----
  /** 清关 HSCODE */
  clearanceHsCode?: string
  /** 清关单价 */
  clearancePrice?: number | null
  /** 清关单价币种 */
  clearancePriceCurrency?: string
  /** 清关型号 */
  clearanceModel?: string
  /** 清关税率（%） */
  clearanceTaxRate?: number | null

  // ---- 财务信息 ----
  /** 采购主体（引用公司主体） */
  purchaseEntity?: string
  /** 报关主体（引用公司主体） */
  customsEntity?: string
  /** 销售主体（引用公司主体） */
  salesEntity?: string
  /** 财务负责人（引用系统用户） */
  financeOwner?: string

  // ---- 图片信息 ----
  /** 产品图片集（含主图外的更多图片） */
  images?: string[]

  // ---- 合规认证 ----
  certifications?: Certification[]
}

/** SPU 已选属性（款式属性汇总） */
export interface SpuSelectedAttr {
  /** 属性名称（引用产品属性资料） */
  name: string
  /** 已选属性值列表 */
  values: string[]
}

/** SPU 包含产品行（变体 SKU） */
export interface SpuSkuRow {
  image?: string
  sku: string
  nameCn: string
  /** 规格属性值：属性名 → 属性值 */
  attrValues: Record<string, string>
}

/** SPU（标准产品单元） */
export interface Spu extends BaseEntity {
  image?: string
  spu: string
  nameCn: string
  nameEn: string
  category: string
  brand: string
  unit: string
  /** 业务状态：开发中 / 在售 / 清仓 / 停售 */
  bizStatus: string
  developer: string
  owner: string
  /** 分配店铺，多选时以逗号拼接存储 */
  shops: string
  attachment: string
  unitSystem: UnitSystem
  netWeight: number
  netWeightUnit: string
  grossWeight: number
  grossWeightUnit: string
  boxNetWeight: number
  boxNetWeightUnit: string
  boxGrossWeight: number
  boxGrossWeightUnit: string
  boxQty: number
  sizeL: number
  sizeW: number
  sizeH: number
  packL: number
  packW: number
  packH: number
  boxL: number
  boxW: number
  boxH: number
  /** 重新生成时是否将 SPU 基础信息应用到新 SKU */
  applySpuInfoToSku?: boolean
  /** 已选属性 */
  selectedAttrs?: SpuSelectedAttr[]
  /** 包含产品（变体 SKU 行） */
  skuRows?: SpuSkuRow[]
  // ---- 财务信息 ----
  purchaseEntity?: string
  customsEntity?: string
  salesEntity?: string
  financeOwner?: string
  // ---- 图片信息 ----
  images?: string[]
  // ---- 合规认证 ----
  certifications?: Certification[]
}

/** 品牌 */
export interface Brand extends BaseEntity {
  name: string
  code: string
  domain: string
  serviceEmail: string
}

/** 分类（支持多层级） */
export interface Category extends BaseEntity {
  name: string
  code: string
  description: string
  parentId: number | null
  parentName: string
  level: number
}

/** 属性 */
export interface Attribute extends BaseEntity {
  name: string
  values: string
}

/** 商品管理（平台在售商品，多数字段平台同步） */
export interface Goods extends BaseEntity {
  image?: string
  asin: string
  parentAsin: string
  sellerSku: string
  saleStatus: string
  fnsku: string
  title: string
  shop: string
  country: string
  channel: string
  skuName: string
  brand: string
  category: string
  price: number
  salePrice: number | null
  salesRank: string
  rating: number
  salesOwner: string
  linkStatus: string
}

/** 第三方授权记录 */
export interface ThirdPartyAuth {
  platform: string
  externalId: string
}

/** 用户管理 */
export interface User extends BaseEntity {
  username: string
  realName: string
  phone: string
  password: string
  email: string
  role: string
  dept: string
  dataPermGroup: string
  position: string
  supervisor: string
  thirdPartyAuth: ThirdPartyAuth[]
}

/** 部门管理 */
export interface Department extends BaseEntity {
  name: string
  parentId: number | null
  parentName: string
  memberCount: number
  leader: string
}

/** 角色管理 */
export interface Role extends BaseEntity {
  name: string
  description: string
  /** 是否为系统内置角色（不可删除） */
  isSystem?: boolean
  /** 功能权限：permissionKey -> 是否授权 */
  funcPermissions?: Record<string, boolean>
  /** 字段权限：fieldKey -> visible | hidden */
  fieldPermissions?: Record<string, 'visible' | 'hidden'>
  /** 数据权限：dataPermKey -> all | owned */
  dataPermissions?: Record<string, 'all' | 'owned'>
}

/** 数据权限可见范围 */
export type DataPermScope = 'all' | 'owned' | 'specified'

/** 单项数据权限配置 */
export interface DataPermTabConfig {
  scope: DataPermScope
  selectedIds: number[]
}

/** 数据权限完整配置（五类 Tab） */
export interface DataPermConfig {
  shop: DataPermTabConfig
  product: DataPermTabConfig
  warehouse: DataPermTabConfig
  supplier: DataPermTabConfig
  document: DataPermTabConfig
}

/** 数据权限 */
export interface DataPermission extends BaseEntity {
  name: string
  description: string
  members: string
  /** 各维度数据权限配置 */
  permConfig?: DataPermConfig
}

/** 店铺管理 */
export interface Shop extends BaseEntity {
  name: string
  code: string
  sellerId: string
  platform: string
  region: string
  country: string
  level: string
  healthRating: string
  healthScore: number
  shopStatus: string
  progress: string
  businessLine: string
  brand: string
  amazonRecord: string
  salesEntity: string
  registerEntity: string
  warehouse: string
  authStatus: string
}

/** 公司主体 */
export interface Company extends BaseEntity {
  code: string
  fullName: string
  shortName: string
  nameEn: string
  creditCode: string
}

/** 银行主体（银行信息） */
export interface BankAccount extends BaseEntity {
  /** 银行编号 */
  code: string
  /** 账户类型：银行 / 第三方平台 */
  accountType: string
  /** 账户类别：一般户 / 基本户 / 其他 */
  accountCategory: string
  /** 开户银行 */
  bankName: string
  /** 账户名称 */
  accountName: string
  /** 账号 */
  accountNo: string
  /** 币种 */
  currency: string
  /** 账户金额 */
  balance: number
  /** 创建人 */
  createdBy: string
}

/** 银行流水 */
export interface BankFlow extends BaseEntity {
  /** 流水号 */
  flowNo: string
  /** 银行编号 */
  bankCode: string
  /** 开户银行 */
  bankName: string
  /** 账户名称 */
  accountName: string
  /** 账号 */
  accountNo: string
  /** 币种 */
  currency: string
  /** 交易类型：初始金额 / 出金 / 入金 / 作废 */
  txType: string
  /** 交易日期 */
  txDate: string
  /** 交易金额 */
  amount: number
  /** 余额 */
  balance: number
  /** 单据类型 */
  docType: string
  /** 关联单号 */
  relatedNo: string
  /** 单据备注 */
  docRemark: string
  /** 操作人 */
  operator: string
  /** 操作时间 */
  operatedAt: string
}

/** 汇率维护（对人民币） */
export interface ExchangeRate extends BaseEntity {
  /** 汇率日期 */
  rateDate: string
  /** 币种 */
  currency: string
  /** 汇率价格（1 外币 = rate 人民币） */
  rate: number
  /** 创建人 */
  createdBy: string
}

/** 采购对账单据状态 */
export type PurchaseReconcileStatus = '待对账' | '待上传发票' | '待财务复核' | '已完成'

/** 采购对账 · 入库明细 */
export interface PurchaseReconcileInbound {
  inboundNo: string
  inboundDate: string
  warehouse: string
  poNo: string
  poChangeNo: string
  purchaseDate: string
  sku: string
  skuName: string
  spu: string
  spuName: string
  logisticsCode: string
  category: string
  brand: string
  purchaseQty: number
  inboundQty: number
}

/** 采购对账 · 发票明细行 */
export interface PurchaseReconcileInvoiceLine {
  invoiceNo: string
  buyerEntity: string
  sellerEntity: string
  itemName: string
  unitPrice: number
  qty: number
  amountExclTax: number
  taxRate: number
  taxAmount: number
  amountInclTax: number
}

/** 采购对账 · 附件 */
export interface PurchaseReconcileAttachment {
  type: string
  name: string
  uploadedAt: string
  terminal: string
  operator: string
}

/** 采购对账 · 操作日志 */
export interface PurchaseReconcileLog {
  operatedAt: string
  terminal: string
  operator: string
  action: string
  detail: string
}

/** 采购对账单 */
export interface PurchaseReconcile extends BaseEntity {
  /** 对账单号 */
  billNo: string
  /** 对账周期 YYYY-MM */
  period: string
  /** 单据状态 */
  docStatus: PurchaseReconcileStatus
  /** 采购主体 */
  purchaseEntity: string
  /** 供应商名称 */
  supplierName: string
  /** 结算方式/周期 */
  settlement: string
  /** 入库总金额（含税） */
  inboundAmount: number
  /** 对账金额（含税） */
  reconcileAmount: number
  /** 发票号码（汇总展示） */
  invoiceNo: string
  /** 币种 */
  currency: string
  /** 联系人 */
  contact: string
  /** 联系方式 */
  phone: string
  /** 采购负责人 */
  buyer: string
  /** 入库明细 */
  inbounds: PurchaseReconcileInbound[]
  /** 发票明细 */
  invoices: PurchaseReconcileInvoiceLine[]
  /** 附件 */
  attachments: PurchaseReconcileAttachment[]
  /** 操作日志 */
  logs: PurchaseReconcileLog[]
}

/** 物流对账单据状态 */
export type LogisticsReconcileStatus = '待对账' | '待上传发票' | '待财务复核' | '已完成'

/** 物流对账 · 费用明细（运单行） */
export interface LogisticsReconcileFeeLine {
  shipDate: string
  outboundNo: string
  shipmentCode: string
  trackingNo: string
  customsNo: string
  channel: string
  plan: string
  origin: string
  destination: string
  sku: string
  skuName: string
  spu: string
  spuName: string
  qty: number
  boxCount: number
  billingMethod: string
  actualWeight: number
}

/** 物流对账单 */
export interface LogisticsReconcile extends BaseEntity {
  billNo: string
  period: string
  docStatus: LogisticsReconcileStatus
  purchaseEntity: string
  customsEntity: string
  logisticsProvider: string
  settlement: string
  freight: number
  tax: number
  customsFee: number
  surcharge: number
  discount: number
  totalAmount: number
  invoiceNo: string
  exchangeRate: number
  contact: string
  phone: string
  logisticsOwner: string
  fees: LogisticsReconcileFeeLine[]
  invoices: PurchaseReconcileInvoiceLine[]
  attachments: PurchaseReconcileAttachment[]
  logs: PurchaseReconcileLog[]
}

/** 供应商资料 */
export interface Supplier extends BaseEntity {
  code: string
  fullName: string
  shortName: string
  cooperation: string
  changeStatus: string
  linkedUsers: number
  warehouse: string
  feishuGroup: string
  buyer: string
  auditor: string
  contact: string
  phone: string
  email: string
}

/** 物流商资料 */
export interface Logistics extends BaseEntity {
  code: string
  fullName: string
  shortName: string
  cooperation: string
  linkedUsers: number
  owner: string
  trackPlatform: string
  feishuGroup: string
  contact: string
  phone: string
  email: string
}

/** 物流方案 */
export interface LogisticsPlan extends BaseEntity {
  /** 方案编码 */
  code: string
  /** 物流商方案名称 */
  name: string
  /** 物流商 */
  provider: string
  /** 运输方式 */
  transportMode: string
  /** 物流渠道 */
  channel: string
  /** 头程承运商 */
  firstCarrier: string
  /** 尾程承运商 */
  lastCarrier: string
  /** 出运/截止时间 */
  cutoffTime: string
  /** 支持发货地 */
  origins: string[]
  /** 支持目的国家 */
  destinations: string[]
  /** 可接货物属性 */
  cargoAttrs: string[]
  /** 是否包税 */
  taxInclusive: string
  /** 是否接一般贸易 */
  generalTrade: string
  /** 计费方式 */
  billingMethod: string
  /** 体积重量比 */
  volumeWeightRatio: string
  /** 单票最低消费体积（CBM） */
  minVolume: number | null
  /** 计重规则 */
  weightRule: string
  /** 材积参数 */
  volumeParam: string
  /** 单票最小计费重（KG） */
  minWeight: number | null
}

/** 物流渠道 */
export interface LogisticsChannel extends BaseEntity {
  name: string
  description: string
  estimatedDays: number
  planIds: number[]
}

/** 仓库资料 */
export interface Warehouse extends BaseEntity {
  name: string
  code: string
  supplier: string
  owner: string
  address: string
  contact: string
  phone: string
  email: string
}

/** 数据字典 */
export interface DictItem extends BaseEntity {
  dictCode: string
  dictName: string
  itemCode: string
  itemName: string
  sort: number
}

/** 列表查询通用参数 */
export interface ListParams {
  page?: number
  pageSize?: number
  keyword?: string
  keywordField?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  [key: string]: unknown
}

/** 列表返回结构 */
export interface ListResult<T> {
  list: T[]
  total: number
  page: number
  pageSize: number
}

/** 当前登录用户 */
export interface LoginUser {
  username: string
  realName: string
  avatar?: string
}

/* ============================ 采购成本看板 ============================ */

/** 看板指标维度 */
export type CostMetric = 'unitCost' | 'qty' | 'avgPrice'

/** 看板时间周期 */
export type CostCycle = 'day' | 'week' | 'month' | 'quarter' | 'year'

/** 看板统计维度 */
export type CostDimension = 'sku' | 'spu'

/** 单个供应商在某 SKU 上的最新成本行（多供应商并列展示） */
export interface PurchaseCostSupplierRow {
  /** 供应商简称（截图里红色标签名，如 "兴源电子"） */
  supplierName: string
  /** 最新含税单价 */
  price: number
  /** 相对上一周期的环比：正值=上涨、负值=下降（单位：元） */
  change: number
  /** 环比百分比，0.xx 形式 */
  changePct: number
  /** 该价格对应的最近接单日期 YYYY-MM-DD */
  orderDate: string
}

/** 趋势图数据点（按所选时间周期的横坐标 + 数值） */
export interface PurchaseCostTrendPoint {
  /** 时间标签（按周期：日 YYYY-MM-DD / 周 YYYY-Www / 月 YYYY-MM / 季度 YYYY-Qn / 年 YYYY） */
  label: string
  /** 该周期的汇总成本值（按当前指标，可能是单价 / 数量 / 均价） */
  value: number
}

/** 采购成本看板单行（按 SKU 或 SPU 维度） */
export interface PurchaseCostDashboardRow {
  /** 唯一 id，spu 维度为 spuCode、sku 维度为 sku */
  id: string
  /** 图片占位色（前端根据 SKU hash 配色） */
  colorKey: string
  /** 维度：sku / spu */
  dimension: CostDimension
  /** SKU 或 SPU 编码 */
  code: string
  /** 名称 */
  name: string
  /** 采购负责人 */
  buyer: string
  /** 分类 */
  category: string
  /** 品牌 */
  brand: string
  /** 最新成本：多供应商并列 */
  latest: PurchaseCostSupplierRow[]
  /** 趋势图（按当前指标 + 周期汇总） */
  trend: PurchaseCostTrendPoint[]
}

/* ============================ 补货需求单（计划一级菜单） ============================ */

/** 补货需求单单据状态 */
export type PurchaseRequisitionStatus =
  | '草稿'
  | '待审批'
  | '待采购'
  | '采购中'
  | '已完成'
  | '已退回'
  | '已作废'

/** 补货需求单 · 商品行 */
export interface PurchaseRequisitionItem {
  /** 行 id（保存后由后端分配） */
  id?: number
  /** 图片占位 */
  image?: string
  /** SKU */
  sku: string
  /** 中文品名 */
  skuName: string
  /** SPU */
  spu: string
  /** 中文款名 */
  spuName: string
  /** 物料编码 */
  materialCode: string
  /** 分类 */
  category: string
  /** 品牌 */
  brand: string
  /** 申请补货量 */
  applyQty: number
  /** 已采购量 */
  purchasedQty: number
  /** 单箱数量 */
  boxQty: number
  /** 箱数 */
  boxCount: number
  /** 期望交货时间 YYYY-MM-DD */
  expectedDeliveryDate?: string
  /** 采购负责人 */
  buyer: string
  /** 产品备注 */
  productRemark?: string
  /** 关联采购订单号 */
  relatedPo?: string
  /** 标签资料（用于标签资料表） */
  tagInfo?: string
}

/** 补货需求单 · 附件 */
export interface PurchaseRequisitionAttachment {
  /** 附件名称 */
  name: string
  /** 附件大小（带单位） */
  size?: string
  /** 上传时间 */
  uploadedAt?: string
  /** 操作人 */
  operator?: string
}

/** 补货需求单 · 操作日志 */
export interface PurchaseRequisitionLog {
  operatedAt: string
  terminal: string
  operator: string
  action: string
  detail: string
}

/** 补货需求单 */
export interface PurchaseRequisition extends BaseEntity {
  /** 补货需求单号 */
  billNo: string
  /** 单据状态 */
  docStatus: PurchaseRequisitionStatus
  /** 申请理由 */
  applyReason: string
  /** 单据负责人 */
  docOwner: string
  /** 采购负责人（默认，可被商品行覆盖） */
  buyer: string
  /** 分类（筛选/汇总用；具体见 item.category） */
  category?: string
  /** 品牌（筛选/汇总用） */
  brand?: string
  /** 单据备注 */
  remark?: string
  /** 附件列表 */
  attachments: PurchaseRequisitionAttachment[]
  /** 商品行 */
  items: PurchaseRequisitionItem[]
  /** 操作日志 */
  logs: PurchaseRequisitionLog[]
  /** 创建人 */
  createdBy: string
  /** 关联采购单号 */
  relatedPoNo?: string
}
