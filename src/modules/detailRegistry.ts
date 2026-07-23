import type { DetailGroup } from '@/components/crud/types'
import type { CrudApi } from '@/mock/api'
import {
  attributeApi,
  bankAccountApi,
  brandApi,
  categoryApi,
  companyApi,
  dataPermissionApi,
  departmentApi,
  exchangeRateApi,
  goodsApi,
  logisticsApi,
  logisticsChannelApi,
  logisticsPlanApi,
  productApi,
  shopApi,
  spuApi,
  supplierApi,
  userApi,
  warehouseApi,
} from '@/mock'

export interface DetailModule {
  entityLabel: string
  /** 详情标题取值字段 */
  nameField: string
  api: CrudApi<any>
  groups: DetailGroup[]
  /** 隐藏详情页编辑按钮 */
  hideEdit?: boolean
  /** 隐藏详情页删除按钮 */
  hideDelete?: boolean
}

const auditItems = [
  { prop: 'createdAt', label: '创建时间', format: 'datetime' as const },
  { prop: 'updatedAt', label: '最近更新时间', format: 'datetime' as const },
  { prop: 'updatedBy', label: '更新人' },
]

/** SKU/SPU 共用的规格与尺寸分组 */
function specGroups(withUnitProps = false): DetailGroup[] {
  return [
    {
      title: '规格信息',
      items: [
        { prop: 'unitSystem', label: '度量单位制' },
        { prop: 'boxQty', label: '单箱数量', format: 'number', suffix: 'pcs' },
        withUnitProps
          ? { prop: 'netWeight', label: '单品净重', format: 'number', unitProp: 'netWeightUnit' }
          : { prop: 'netWeight', label: '单品净重', format: 'number', suffix: 'g' },
        withUnitProps
          ? { prop: 'grossWeight', label: '单品毛重', format: 'number', unitProp: 'grossWeightUnit' }
          : { prop: 'grossWeight', label: '单品毛重', format: 'number', suffix: 'g' },
        withUnitProps
          ? { prop: 'boxNetWeight', label: '单箱净重', format: 'number', unitProp: 'boxNetWeightUnit' }
          : { prop: 'boxNetWeight', label: '单箱净重', format: 'number', suffix: 'g' },
        withUnitProps
          ? { prop: 'boxGrossWeight', label: '单箱毛重', format: 'number', unitProp: 'boxGrossWeightUnit' }
          : { prop: 'boxGrossWeight', label: '单箱毛重', format: 'number', suffix: 'g' },
      ],
    },
    {
      title: '尺寸信息',
      items: [
        { prop: 'size', label: '单品尺寸', joinProps: ['sizeL', 'sizeW', 'sizeH'], suffix: 'cm' },
        { prop: 'pack', label: '包装尺寸', joinProps: ['packL', 'packW', 'packH'], suffix: 'cm' },
        { prop: 'box', label: '单箱尺寸', joinProps: ['boxL', 'boxW', 'boxH'], suffix: 'cm' },
      ],
    },
  ]
}

/** 通用详情页（/detail/:module/:id）的数据源与展示配置 */
export const detailRegistry: Record<string, DetailModule> = {
  product: {
    entityLabel: 'SKU',
    nameField: 'nameCn',
    api: productApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'image', label: '产品图片', format: 'image', full: true },
          { prop: 'sku', label: 'SKU' },
          { prop: 'spu', label: 'SPU' },
          { prop: 'nameCn', label: '中文品名' },
          { prop: 'materialCode', label: '物料编码' },
          { prop: 'nameEn', label: '英文品名' },
          { prop: 'category', label: '分类' },
          { prop: 'unit', label: '单位' },
          { prop: 'brand', label: '品牌' },
          { prop: 'status', label: '状态', format: 'status' },
          { prop: 'material', label: '材质' },
          { prop: 'developer', label: '开发人员' },
          { prop: 'usage', label: '用途' },
          { prop: 'owner', label: '产品负责人' },
          { prop: 'attachment', label: '附件' },
        ],
      },
      ...specGroups(true),
      { title: '系统信息', items: auditItems },
    ],
  },

  spu: {
    entityLabel: 'SPU',
    nameField: 'nameCn',
    api: spuApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'image', label: '商品图片', format: 'image' },
          { prop: 'spu', label: 'SPU' },
          { prop: 'nameCn', label: '中文款名' },
          { prop: 'nameEn', label: '英文款名' },
          { prop: 'category', label: '分类' },
          { prop: 'brand', label: '品牌' },
          { prop: 'unit', label: '单位' },
          { prop: 'bizStatus', label: '状态' },
          { prop: 'developer', label: '开发人' },
          { prop: 'owner', label: '产品负责人' },
          { prop: 'shops', label: '分配店铺', full: true },
          { prop: 'attachment', label: '附件' },
        ],
      },
      ...specGroups(true),
      {
        title: '财务信息',
        items: [
          { prop: 'purchaseEntity', label: '采购主体' },
          { prop: 'customsEntity', label: '报关主体' },
          { prop: 'salesEntity', label: '销售主体' },
          { prop: 'financeOwner', label: '财务负责人' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  brand: {
    entityLabel: '品牌',
    nameField: 'name',
    api: brandApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '品牌名称' },
          { prop: 'code', label: '品牌编码' },
          { prop: 'domain', label: '品牌域名' },
          { prop: 'serviceEmail', label: '品牌售后邮箱' },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  category: {
    entityLabel: '分类',
    nameField: 'name',
    api: categoryApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '分类名称' },
          { prop: 'code', label: '分类编码' },
          { prop: 'parentName', label: '上级分类' },
          { prop: 'description', label: '描述', full: true },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  attribute: {
    entityLabel: '属性',
    nameField: 'name',
    api: attributeApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '属性' },
          { prop: 'status', label: '状态', format: 'status' },
          { prop: 'values', label: '属性值名称-属性值简码', full: true },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  goods: {
    entityLabel: '商品',
    nameField: 'title',
    api: goodsApi,
    hideEdit: true,
    hideDelete: true,
    groups: [
      {
        title: '平台信息',
        items: [
          { prop: 'asin', label: 'ASIN' },
          { prop: 'parentAsin', label: '父ASIN' },
          { prop: 'sellerSku', label: '销售SKU' },
          { prop: 'fnsku', label: 'FNSKU' },
          { prop: 'saleStatus', label: '状态' },
          { prop: 'channel', label: '配送渠道' },
          { prop: 'shop', label: '店铺' },
          { prop: 'country', label: '国家' },
          { prop: 'title', label: '商品标题', full: true },
        ],
      },
      {
        title: '商品属性',
        items: [
          { prop: 'brand', label: '品牌' },
          { prop: 'category', label: '分类' },
          { prop: 'price', label: '单价 (USD)', format: 'number', big: true },
          { prop: 'salePrice', label: '优惠价 (USD)', format: 'number' },
          { prop: 'rating', label: '星级评分', big: true },
          { prop: 'salesRank', label: '销售排名', full: true },
        ],
      },
      {
        title: '本地关联',
        items: [
          { prop: 'skuName', label: 'SKU/中文品名' },
          { prop: 'linkStatus', label: '关联状态' },
          { prop: 'salesOwner', label: '销售负责人' },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'createdAt', label: '创建时间', format: 'datetime' },
          { prop: 'updatedAt', label: '最近更新时间', format: 'datetime' },
        ],
      },
    ],
  },

  user: {
    entityLabel: '用户',
    nameField: 'realName',
    api: userApi,
    groups: [
      {
        title: '账号信息',
        items: [
          { prop: 'username', label: '用户名' },
          { prop: 'realName', label: '真实姓名' },
          { prop: 'phone', label: '手机号' },
          { prop: 'email', label: '邮箱' },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      {
        title: '组织与权限',
        items: [
          { prop: 'role', label: '角色' },
          { prop: 'dept', label: '部门' },
          { prop: 'dataPermGroup', label: '数据权限组' },
          { prop: 'position', label: '岗位' },
          { prop: 'supervisor', label: '上级主管' },
        ],
      },
      {
        title: '第三方授权',
        items: [{ prop: 'thirdPartyAuth', label: '已授权平台', full: true }],
      },
      {
        title: '系统信息',
        items: [{ prop: 'createdAt', label: '创建时间', format: 'datetime' }],
      },
    ],
  },

  department: {
    entityLabel: '部门',
    nameField: 'name',
    api: departmentApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '部门名称' },
          { prop: 'parentName', label: '上级部门' },
          { prop: 'leader', label: '部门负责人' },
          { prop: 'memberCount', label: '部门人数', format: 'number', big: true },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      {
        title: '系统信息',
        items: [{ prop: 'createdAt', label: '创建时间', format: 'datetime' }],
      },
    ],
  },

  dataPermission: {
    entityLabel: '数据权限',
    nameField: 'name',
    api: dataPermissionApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '规则名称' },
          { prop: 'status', label: '状态', format: 'status' },
          { prop: 'description', label: '规则描述', full: true },
          { prop: 'members', label: '应用成员', full: true },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  shop: {
    entityLabel: '店铺',
    nameField: 'name',
    api: shopApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '店铺名称' },
          { prop: 'code', label: '店铺编码' },
          { prop: 'sellerId', label: 'SellerID' },
          { prop: 'platform', label: '平台' },
          { prop: 'region', label: '区域' },
          { prop: 'country', label: '国家' },
          { prop: 'status', label: '启用状态', format: 'status' },
        ],
      },
      {
        title: '经营状态',
        items: [
          { prop: 'level', label: '店铺等级', big: true },
          { prop: 'healthRating', label: '账户健康评级' },
          { prop: 'healthScore', label: '账户健康分数', format: 'number', big: true },
          { prop: 'shopStatus', label: '店铺状态' },
          { prop: 'progress', label: '处理进度' },
          { prop: 'businessLine', label: '业务线' },
        ],
      },
      {
        title: '归属与授权',
        items: [
          { prop: 'brand', label: '所属品牌' },
          { prop: 'amazonRecord', label: '亚马逊备案' },
          { prop: 'salesEntity', label: '销售主体' },
          { prop: 'registerEntity', label: '注册主体' },
          { prop: 'warehouse', label: '关联仓库' },
          { prop: 'authStatus', label: '授权状态' },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'updatedAt', label: '更新时间', format: 'datetime' },
          { prop: 'updatedBy', label: '更新人' },
        ],
      },
    ],
  },

  company: {
    entityLabel: '公司主体',
    nameField: 'fullName',
    api: companyApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'code', label: '公司编码' },
          { prop: 'fullName', label: '公司全称' },
          { prop: 'shortName', label: '公司简称' },
          { prop: 'nameEn', label: '英文名称' },
          { prop: 'status', label: '状态', format: 'status' },
          { prop: 'creditCode', label: '统一社会信用代码', full: true },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'createdAt', label: '创建时间', format: 'datetime' },
          { prop: 'updatedAt', label: '最近更新时间', format: 'datetime' },
        ],
      },
    ],
  },

  'bank-account': {
    entityLabel: '银行主体',
    nameField: 'accountName',
    api: bankAccountApi,
    hideDelete: true,
    groups: [
      {
        title: '账户信息',
        items: [
          { prop: 'code', label: '银行编号' },
          { prop: 'accountType', label: '账户类型' },
          { prop: 'accountCategory', label: '账户类别' },
          { prop: 'bankName', label: '开户银行' },
          { prop: 'accountName', label: '账户名称' },
          { prop: 'accountNo', label: '账号' },
          { prop: 'currency', label: '币种' },
          { prop: 'balance', label: '账户金额', format: 'number' },
          { prop: 'remark', label: '备注', full: true },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'createdBy', label: '创建人' },
          { prop: 'createdAt', label: '创建时间', format: 'datetime' },
          { prop: 'updatedBy', label: '更新人' },
          { prop: 'updatedAt', label: '更新时间', format: 'datetime' },
        ],
      },
    ],
  },

  'exchange-rate': {
    entityLabel: '汇率',
    nameField: 'currency',
    api: exchangeRateApi,
    hideDelete: true,
    groups: [
      {
        title: '汇率信息',
        items: [
          { prop: 'rateDate', label: '汇率日期' },
          { prop: 'currency', label: '币种' },
          { prop: 'rate', label: '汇率价格', format: 'number' },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'createdBy', label: '创建人' },
          { prop: 'createdAt', label: '创建时间', format: 'datetime' },
          { prop: 'updatedBy', label: '更新人' },
          { prop: 'updatedAt', label: '更新时间', format: 'datetime' },
        ],
      },
    ],
  },

  supplier: {
    entityLabel: '供应商',
    nameField: 'fullName',
    api: supplierApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'code', label: '供应商编码' },
          { prop: 'changeStatus', label: '变更状态' },
          { prop: 'fullName', label: '供应商全称' },
          { prop: 'shortName', label: '供应商简称' },
          { prop: 'cooperation', label: '合作状态' },
          { prop: 'status', label: '启用状态', format: 'status' },
        ],
      },
      {
        title: '对接信息',
        items: [
          { prop: 'linkedUsers', label: '关联用户数', format: 'number', big: true },
          { prop: 'warehouse', label: '供应商仓库' },
          { prop: 'feishuGroup', label: '飞书对接群' },
          { prop: 'buyer', label: '采购负责人' },
          { prop: 'auditor', label: '审厂人' },
        ],
      },
      {
        title: '联系方式',
        items: [
          { prop: 'contact', label: '联系人' },
          { prop: 'phone', label: '手机号' },
          { prop: 'email', label: '邮箱' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  logistics: {
    entityLabel: '物流商',
    nameField: 'fullName',
    api: logisticsApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'code', label: '物流商编码' },
          { prop: 'fullName', label: '物流商全称' },
          { prop: 'shortName', label: '物流商简称' },
          { prop: 'cooperation', label: '合作状态' },
          { prop: 'status', label: '启停用状态', format: 'status' },
        ],
      },
      {
        title: '对接信息',
        items: [
          { prop: 'linkedUsers', label: '关联用户数', format: 'number', big: true },
          { prop: 'owner', label: '物流负责人' },
          { prop: 'trackPlatform', label: '物流轨迹平台' },
          { prop: 'feishuGroup', label: '飞书对接群' },
        ],
      },
      {
        title: '联系方式',
        items: [
          { prop: 'contact', label: '联系人' },
          { prop: 'phone', label: '手机号' },
          { prop: 'email', label: '邮箱' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  'logistics-channel': {
    entityLabel: '物流渠道',
    nameField: 'name',
    api: logisticsChannelApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '物流渠道' },
          { prop: 'description', label: '渠道描述', full: true },
          { prop: 'estimatedDays', label: '预计整体时效', suffix: '天' },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  'logistics-plan': {
    entityLabel: '物流方案',
    nameField: 'name',
    api: logisticsPlanApi,
    groups: [
      {
        title: '基础信息',
        items: [
          { prop: 'code', label: '方案编码' },
          { prop: 'name', label: '方案名称' },
          { prop: 'provider', label: '物流商' },
          { prop: 'transportMode', label: '运输方式' },
          { prop: 'channel', label: '物流渠道' },
          { prop: 'cutoffTime', label: '出运/截止时间' },
          { prop: 'firstCarrier', label: '头程承运商' },
          { prop: 'lastCarrier', label: '尾程承运商' },
          { prop: 'status', label: '状态', format: 'status' },
        ],
      },
      {
        title: '业务范围',
        items: [
          { prop: 'origins', label: '支持发货地' },
          { prop: 'destinations', label: '支持目的国' },
          { prop: 'cargoAttrs', label: '可接货物属性' },
          { prop: 'taxInclusive', label: '是否包税' },
          { prop: 'generalTrade', label: '是否接一般贸易' },
        ],
      },
      {
        title: '运费规则',
        items: [
          { prop: 'billingMethod', label: '计费方式' },
          { prop: 'volumeWeightRatio', label: '体积重量比' },
          { prop: 'minVolume', label: '单票最低消费体积', suffix: 'CBM' },
          { prop: 'weightRule', label: '计重规则' },
          { prop: 'volumeParam', label: '材积参数' },
          { prop: 'minWeight', label: '单票最小计费重', suffix: 'KG' },
        ],
      },
      { title: '系统信息', items: auditItems },
    ],
  },

  warehouse: {
    entityLabel: '仓库',
    nameField: 'name',
    api: warehouseApi,
    groups: [
      {
        title: '基本信息',
        items: [
          { prop: 'name', label: '仓库名称' },
          { prop: 'code', label: '仓库编码' },
          { prop: 'supplier', label: '关联供应商' },
          { prop: 'owner', label: '负责人' },
          { prop: 'status', label: '状态', format: 'status' },
          { prop: 'address', label: '详细地址', full: true },
        ],
      },
      {
        title: '联系方式',
        items: [
          { prop: 'contact', label: '联系人' },
          { prop: 'phone', label: '手机号' },
          { prop: 'email', label: '邮箱' },
        ],
      },
      {
        title: '系统信息',
        items: [
          { prop: 'createdAt', label: '创建时间', format: 'datetime' },
          { prop: 'updatedAt', label: '最近更新', format: 'datetime' },
        ],
      },
    ],
  },
}
