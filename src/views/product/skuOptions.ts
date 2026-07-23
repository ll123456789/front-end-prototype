import { brands, categories, companies, dictItems, spus, suppliers, users } from '@/mock/data'
import type { OptionItem } from '@/components/crud/types'

/** 分类引用产品分类主数据（二级分类） */
export const categoryOptions: OptionItem[] = categories
  .filter((c) => c.level === 2)
  .map((c) => ({ label: c.name, value: c.name }))

export const brandOptions: OptionItem[] = brands.map((b) => ({ label: b.name, value: b.name }))

/** 单位引用计量单位主数据（字典 UNIT） */
export const unitOptions: OptionItem[] = dictItems
  .filter((d) => d.dictCode === 'UNIT')
  .map((d) => ({ label: d.itemName, value: d.itemName }))

export const spuOptions: OptionItem[] = spus.map((s) => ({
  label: `${s.spu}（${s.nameCn}）`,
  value: s.spu,
}))

/** 开发人员 / 各负责人引用系统用户，展示用户姓名 */
export const userOptions: OptionItem[] = users.map((u) => ({ label: u.realName, value: u.realName }))

/** 状态枚举对照系统字典（SKUSTATUS） */
export const statusOptions: OptionItem[] = dictItems
  .filter((d) => d.dictCode === 'SKUSTATUS')
  .map((d) => ({ label: d.itemName, value: d.itemCode.toLowerCase() }))

export const unitSystemOptions: OptionItem[] = [
  { label: '公制', value: 'METRIC' },
  { label: '英制', value: 'IMPERIAL' },
]

export const weightUnits: OptionItem[] = [
  { label: 'g', value: 'g' },
  { label: 'kg', value: 'kg' },
]

/** 币种（枚举待业务字典确认，先内置常用币种） */
export const currencyOptions: OptionItem[] = ['CNY', 'USD', 'EUR', 'GBP', 'JPY'].map((c) => ({
  label: c,
  value: c,
}))

/** 供应商主数据：选择器展示名称 + 代码 */
export const supplierOptions = suppliers.map((s) => ({
  label: s.fullName,
  value: s.fullName,
  code: s.code,
}))

/** 公司主体 */
export const companyOptions: OptionItem[] = companies.map((c) => ({
  label: c.fullName,
  value: c.fullName,
}))

/** 是否含税 */
export const taxIncludedOptions: OptionItem[] = [
  { label: '是', value: 'Y' },
  { label: '否', value: 'N' },
]

/** 货物属性（枚举待业务字典定义） */
export const cargoAttributeOptions: OptionItem[] = ['普货', '带电', '带磁', '液体', '粉末'].map(
  (v) => ({ label: v, value: v }),
)

/** 品牌类型（枚举待业务字典定义） */
export const brandTypeOptions: OptionItem[] = [
  '无品牌',
  '境内自主品牌',
  '境内收购品牌',
  '境外品牌（贴牌生产）',
  '境外品牌（其他）',
].map((v) => ({ label: v, value: v }))

/** 原产地（地区） */
export const originOptions: OptionItem[] = ['中国', '中国香港', '越南', '泰国', '印度尼西亚'].map(
  (v) => ({ label: v, value: v }),
)

/** 出口享惠情况（枚举待业务字典定义） */
export const exportBenefitOptions: OptionItem[] = [
  '出口货物在最终目的国（地区）不享受优惠关税',
  '出口货物在最终目的国（地区）享受优惠关税',
  '出口货物不能确定在最终目的国（地区）享受优惠关税',
].map((v) => ({ label: v, value: v }))

/** 认证适用国家（字典待补全） */
export const countryOptions: OptionItem[] = [
  '美国',
  '加拿大',
  '英国',
  '德国',
  '法国',
  '日本',
  '澳大利亚',
  '欧盟',
].map((v) => ({ label: v, value: v }))
