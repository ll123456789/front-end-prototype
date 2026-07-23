/** 银行信息 / 流水共用选项 */

export const currencyOptions = ['CNY', 'USD', 'EUR', 'GBP', 'JPY', 'HKD'].map((v) => ({
  label: v,
  value: v,
}))

export const accountTypeOptions = [
  { label: '银行', value: '银行' },
  { label: '第三方平台', value: '第三方平台' },
]

export const accountCategoryOptions = [
  { label: '一般户', value: '一般户' },
  { label: '基本户', value: '基本户' },
  { label: '其他', value: '其他' },
]

export const bankNameOptions = [
  '汇丰银行',
  '中国银行',
  '招商银行',
  '工商银行',
  '建设银行',
  '农业银行',
  '交通银行',
  '渣打银行',
  '花旗银行',
  'pingpong',
  'PingPong',
  'P卡',
  'Payoneer',
].map((v) => ({ label: v, value: v }))

export const txTypeOptions = [
  { label: '初始金额', value: '初始金额' },
  { label: '入金', value: '入金' },
  { label: '出金', value: '出金' },
  { label: '作废', value: '作废' },
]

export const docTypeOptions = [
  { label: '初始入账', value: '初始入账' },
  { label: '应付款', value: '应付款' },
  { label: '应收款', value: '应收款' },
]
