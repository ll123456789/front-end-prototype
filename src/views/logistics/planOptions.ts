/** 物流方案表单 / 筛选共用选项 */

export const transportModeOptions = ['海派', '海卡', '快船', '卡航', '铁路', '空运', '红单'].map((v) => ({
  label: v,
  value: v,
}))

export const channelOptions = [
  '京星限时达',
  '美森正班 CLX',
  '英国专线',
  '加拿大大海运',
  '欧盟铁路专线',
  '欧洲卡航专线',
  '美森限时达',
  '大陆 UPS 红单',
  '美国海派经济线',
  '香港 UPS 红单',
  'ZIM 以星海卡',
  '美森加班海派',
  '英国空派带电',
  '英国空派包税',
  '美国海派标准线',
].map((v) => ({ label: v, value: v }))

export const firstCarrierOptions = [
  '船司-Matson',
  '船司-ZIM',
  '卡航',
  '中欧班列',
  'UPS',
  '空运',
].map((v) => ({ label: v, value: v }))

export const lastCarrierOptions = [
  '卡车',
  'UPS',
  'FedEx',
  'DHL',
  '卡派',
  '皇家邮政',
].map((v) => ({ label: v, value: v }))

export const originOptions = ['深圳', '义乌', '广州', '上海', '宁波', '香港', '重庆'].map((v) => ({
  label: v,
  value: v,
}))

export const destinationOptions = ['美国', '加拿大', '英国', '德国', '法国', '荷兰'].map((v) => ({
  label: v,
  value: v,
}))

export const cargoAttrOptions = ['普货', '带电', '敏感', '文件'].map((v) => ({ label: v, value: v }))

export const yesNoOptions = [
  { label: '是', value: '是' },
  { label: '否', value: '否' },
]

export const billingMethodOptions = ['实重计费', '体积重计费', '取大计费'].map((v) => ({
  label: v,
  value: v,
}))

export const weightRuleOptions = ['实重', '体积重', '实重与体积重取大'].map((v) => ({
  label: v,
  value: v,
}))
