import type {
  Attribute,
  BankAccount,
  BankFlow,
  Brand,
  Category,
  Company,
  DataPermission,
  Department,
  DictItem,
  ExchangeRate,
  Goods,
  Logistics,
  LogisticsChannel,
  LogisticsPlan,
  LogisticsReconcile,
  LogisticsReconcileStatus,
  Product,
  PurchaseReconcile,
  PurchaseReconcileStatus,
  PurchaseRequisition,
  PurchaseRequisitionStatus,
  Role,
  Shop,
  Spu,
  Supplier,
  User,
  Warehouse,
} from '@/types'
import type { EnableStatus } from '@/types'

/** 生成递减的创建时间，保证列表有真实时间分布 */
function dateOf(index: number): string {
  const base = new Date('2026-07-10T09:30:00').getTime()
  return new Date(base - index * 36 * 3600 * 1000 - (index % 5) * 47 * 60 * 1000).toISOString()
}

/** 更新时间略晚于创建时间 */
function updateOf(index: number): string {
  const base = new Date(dateOf(index)).getTime()
  return new Date(base + ((index % 4) + 1) * 5 * 3600 * 1000).toISOString()
}

function statusOf(index: number): EnableStatus {
  return index % 6 === 4 ? 'disabled' : 'enabled'
}

const updaters = ['玲同学', '李云', '陈木', '何青', '小林'] as const
function updaterOf(index: number): string {
  return updaters[index % updaters.length]
}

const developers = ['张伟', '李娜', '王强', '刘敏'] as const
const owners = ['李云', '陈雪', '张伟', '李娜'] as const

// ---------------- SKU（产品资料） ----------------
// [中文品名, 英文品名, 分类（引用二级分类主数据）, 品牌, 材质, 用途]
const productSeeds = [
  ['无线蓝牙耳机 Pro', 'Wireless BT Earbuds Pro', '耳机音频', 'SoundMax', 'ABS+硅胶', '通勤降噪听音'],
  ['便携迷你风扇', 'Portable Mini Fan', '家用电器', 'CoolBreeze', 'ABS', '夏季随身降温'],
  ['宠物自动喂食器', 'Auto Pet Feeder', '宠物喂养', 'PetCare', 'ABS+不锈钢', '定时定量喂食'],
  ['折叠瑜伽垫', 'Folding Yoga Mat', '健身器材', 'FitLife', 'TPE', '家庭健身'],
  ['LED 化妆镜', 'LED Makeup Mirror', '美容仪器', 'GlowUp', 'ABS+玻璃', '桌面化妆补光'],
  ['车载手机支架', 'Car Phone Mount', '车载电子', 'DriveMate', '铝合金+硅胶', '车内导航固定'],
  ['儿童益智积木', 'Kids Building Blocks', '益智玩具', 'KidJoy', '食品级 ABS', '3 岁以上益智'],
  ['不锈钢保温杯', 'Insulated Tumbler', '厨房用品', 'ThermoKing', '304 不锈钢', '户外保温饮水'],
  ['智能体脂秤', 'Smart Body Scale', '智能设备', 'SoundMax', '钢化玻璃+ABS', '家庭健康监测'],
  ['户外露营灯', 'Camping Lantern', '露营装备', 'FitLife', 'ABS+PC', '露营夜间照明'],
  ['电动剃须刀', 'Electric Shaver', '个人护理', 'GlowUp', 'ABS+不锈钢', '男士日常剃须'],
  ['宠物梳毛器', 'Pet Grooming Brush', '宠物清洁', 'PetCare', 'ABS+TPR', '宠物日常梳理'],
  ['无线充电器', 'Wireless Charger', '充电配件', 'SoundMax', 'ABS+PC', '手机快充'],
  ['厨房电子秤', 'Kitchen Scale', '厨房用品', 'CoolBreeze', 'ABS+钢化玻璃', '烘焙称量'],
  ['婴儿硅胶餐盘', 'Baby Silicone Plate', '喂养用品', 'KidJoy', '食品级硅胶', '婴幼儿辅食'],
  ['车载吸尘器', 'Car Vacuum', '车载电子', 'DriveMate', 'ABS+HEPA', '车内清洁'],
  ['筋膜按摩枪', 'Massage Gun', '健身器材', 'FitLife', 'ABS+硅胶', '运动后放松'],
  ['智能门铃', 'Video Doorbell', '智能设备', 'SoundMax', 'ABS+PC', '入户安防'],
  ['香薰加湿器', 'Aroma Diffuser', '家用电器', 'CoolBreeze', 'ABS+PP', '卧室加湿香薰'],
  ['旅行收纳袋套装', 'Packing Cubes Set', '收纳整理', 'ThermoKing', '尼龙', '行李分类收纳'],
] as const

export const products: Product[] = productSeeds.map((s, i) => ({
  id: i + 1,
  sku: `SKU-${String(10001 + i)}`,
  spu: `SPU${String(2001 + Math.floor(i / 2))}`,
  nameCn: s[0],
  nameEn: s[1],
  materialCode: `WL${String(880001 + i * 7)}`,
  category: s[2],
  brand: s[3],
  unit: i % 3 === 0 ? '台' : i % 3 === 1 ? '个' : '套',
  material: s[4],
  usage: s[5],
  developer: developers[i % 4],
  owner: owners[i % 4],
  attachment: i % 4 === 0 ? '产品立项书.xls' : '',
  unitSystem: 'METRIC',
  netWeight: 120 + i * 35,
  netWeightUnit: 'g',
  boxNetWeight: (120 + i * 35) * 20,
  boxNetWeightUnit: 'g',
  grossWeight: 160 + i * 38,
  grossWeightUnit: 'g',
  boxGrossWeight: (160 + i * 38) * 20 + 500,
  boxGrossWeightUnit: 'g',
  sizeL: 12 + (i % 8),
  sizeW: 8 + (i % 6),
  sizeH: 4 + (i % 5),
  boxQty: [20, 30, 40, 50][i % 4],
  packL: 14 + (i % 8),
  packW: 10 + (i % 6),
  packH: 6 + (i % 5),
  boxL: 45 + (i % 10),
  boxW: 35 + (i % 8),
  boxH: 30 + (i % 6),
  docStatus: i % 6 === 5 ? 'draft' : 'submitted',
  // 采购信息
  purchaseLeadTime: 15 + (i % 4) * 5,
  purchaseCost: Math.round((30 + i * 6.5) * 100) / 100,
  purchaseCostCurrency: 'CNY',
  purchaseOwner: ['周凯', '何俊'][i % 2],
  purchaseRemark: i % 4 === 0 ? '旺季前需提前 30 天备货' : '',
  supplierQuotes: [
    {
      supplierName: ['深圳市华声电子有限公司', '东莞市精铸模具制品厂', '广州优品包装材料有限公司'][i % 3],
      supplierCode: `SU${String(10001 + (i % 3)).slice(1)}`,
      taxIncluded: i % 2 === 0 ? 'Y' : 'N',
      currency: 'CNY',
      taxRate: 13,
      priceExclTax: Math.round((26 + i * 5.8) * 100) / 100,
      priceCurrency: 'CNY',
      leadTime: 12 + (i % 4) * 5,
    },
  ],
  // 物流信息（报关）
  customsNameCn: s[0],
  customsNameEn: s[1],
  customsMaterial: s[4],
  customsUsage: s[5],
  hsCode: `85${String(176300 + i * 91)}`,
  customsPrice: Math.round((5 + i * 1.3) * 100) / 100,
  customsPriceCurrency: 'USD',
  cargoAttribute: i % 5 === 0 ? '带电' : '普货',
  customsUnit: i % 3 === 0 ? '台' : i % 3 === 1 ? '个' : '套',
  customsModel: `M-${String(100 + i)}`,
  brandType: '境内自主品牌',
  originPlace: '中国',
  domesticSource: '深圳',
  exportBenefit: '出口货物在最终目的国（地区）不享受优惠关税',
  taxExemption: '照章征税',
  otherDeclareElements: i % 4 === 0 ? '无线蓝牙 5.3；含锂电池' : '',
  logisticsOwner: '邓超',
  // 物流信息（清关）
  clearanceHsCode: `8518${String(300000 + i * 73).slice(0, 6)}`,
  clearancePrice: Math.round((6 + i * 1.4) * 100) / 100,
  clearancePriceCurrency: 'USD',
  clearanceModel: `M-${String(100 + i)}`,
  clearanceTaxRate: [0, 3.9, 7.5][i % 3],
  // 财务信息
  purchaseEntity: '深圳麦可可科技有限公司',
  customsEntity: '深圳市麦氏进出口有限公司',
  salesEntity: ['香港汇拢国际贸易有限公司', 'MKK Technology Inc.'][i % 2],
  financeOwner: '孙浩',
  // 图片 / 合规
  images: [],
  certifications:
    i % 3 === 0
      ? [
          {
            certType: ['CE', 'FCC', 'RoHS'][i % 3],
            certOrg: 'SGS 通标标准技术服务有限公司',
            country: ['美国', '德国', '英国'][i % 3],
            applyCompany: '深圳麦可可科技有限公司',
            testDate: '2026-05-12',
            publishDate: '2026-06-01',
            certNo: `CERT-${String(202600 + i * 17)}`,
            attachment: '检测报告.pdf',
          },
        ]
      : [],
  status: statusOf(i),
  createdAt: dateOf(i),
  updatedAt: updateOf(i),
  updatedBy: updaterOf(i),
  remark: i % 5 === 0 ? '重点开发款' : undefined,
}))

// ---------------- SPU ----------------
const bizStatusOf = (i: number) => (['在售', '开发中', '在售', '清仓', '停售'] as const)[i % 5]

export const spus: Spu[] = productSeeds.slice(0, 16).map((s, i) => ({
  id: i + 1,
  spu: `SPU${String(2001 + i)}`,
  nameCn: `${s[0]}系列`,
  nameEn: `${s[1]} Series`,
  category: s[2],
  brand: s[3],
  unit: i % 3 === 0 ? '台' : i % 3 === 1 ? '个' : '套',
  bizStatus: bizStatusOf(i),
  developer: developers[i % 4],
  owner: owners[i % 4],
  shops: ['Starfitness-US', 'Healthy Win-US', 'Starfitness-US, Healthy Win-US'][i % 3],
  attachment: i % 5 === 0 ? '项目立项书.xls' : '',
  unitSystem: 'METRIC',
  netWeight: 130 + i * 30,
  netWeightUnit: 'g',
  grossWeight: 170 + i * 33,
  grossWeightUnit: 'g',
  boxNetWeight: (130 + i * 30) * 20,
  boxNetWeightUnit: 'g',
  boxGrossWeight: (170 + i * 33) * 20 + 500,
  boxGrossWeightUnit: 'g',
  boxQty: [20, 30, 40, 50][i % 4],
  sizeL: 12 + (i % 8),
  sizeW: 8 + (i % 6),
  sizeH: 4 + (i % 5),
  packL: 14 + (i % 8),
  packW: 10 + (i % 6),
  packH: 6 + (i % 5),
  boxL: 45 + (i % 10),
  boxW: 35 + (i % 8),
  boxH: 30 + (i % 6),
  applySpuInfoToSku: false,
  selectedAttrs:
    i % 4 === 0
      ? [
          { name: '颜色', values: ['白色', '红色'] },
          { name: '尺码', values: ['M', 'L'] },
        ]
      : i % 4 === 1
        ? [{ name: '颜色', values: ['黑色'] }]
        : [],
  skuRows:
    i % 4 === 0
      ? [
          { sku: `${s[0].slice(0, 3)}-1`, nameCn: `${s[0]}-1`, attrValues: { 颜色: '白色', 尺码: 'M' } },
          { sku: `${s[0].slice(0, 3)}-2`, nameCn: `${s[0]}-2`, attrValues: { 颜色: '红色', 尺码: 'L' } },
        ]
      : [],
  purchaseEntity: i % 3 === 0 ? '深圳麦可可科技有限公司' : '',
  customsEntity: '',
  salesEntity: '',
  financeOwner: owners[i % 4],
  images: [],
  certifications: [],
  status: statusOf(i + 1),
  createdAt: dateOf(i + 1),
  updatedAt: updateOf(i + 1),
  updatedBy: updaterOf(i + 1),
}))

// ---------------- 品牌 ----------------
const brandSeeds = [
  ['SoundMax', 'soundmax.com', 'service@soundmax.com'],
  ['CoolBreeze', 'coolbreeze.shop', 'support@coolbreeze.shop'],
  ['PetCare', 'petcare.press', 'service@petcare.press'],
  ['FitLife', 'fitlife.store', 'care@fitlife.store'],
  ['GlowUp', 'glowup.beauty', 'service@glowup.beauty'],
  ['DriveMate', 'drivemate.auto', 'support@drivemate.auto'],
  ['KidJoy', 'kidjoy.toys', 'service@kidjoy.toys'],
  ['ThermoKing', 'thermoking.shop', 'care@thermoking.shop'],
  ['HomeEase', 'homeease.life', 'service@homeease.life'],
  ['TechNova', 'technova.io', 'support@technova.io'],
  ['AquaPure', 'aquapure.com', 'service@aquapure.com'],
  ['SunnyKids', 'sunnykids.fun', 'care@sunnykids.fun'],
  ['MaxTool', 'maxtool.pro', 'service@maxtool.pro'],
  ['BeautyLab', 'beautylab.paris', 'support@beautylab.paris'],
  ['CampGo', 'campgo.outdoor', 'service@campgo.outdoor'],
  ['SilkDream', 'silkdream.it', 'care@silkdream.it'],
] as const

export const brands: Brand[] = brandSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  code: `BRD${String(1001 + i)}`,
  domain: s[1],
  serviceEmail: s[2],
  status: statusOf(i),
  createdAt: dateOf(i + 2),
  updatedAt: updateOf(i + 2),
  updatedBy: updaterOf(i + 2),
}))

// ---------------- 分类（树形多层级） ----------------
const level1 = ['3C 数码', '家居生活', '宠物用品', '运动户外', '美妆个护', '汽车配件', '母婴玩具'] as const
const level2Seeds: ReadonlyArray<readonly [string, string, string]> = [
  ['耳机音频', '3C 数码', '蓝牙耳机、音箱类'],
  ['智能设备', '3C 数码', '智能家居、穿戴'],
  ['充电配件', '3C 数码', '充电器、数据线'],
  ['厨房用品', '家居生活', '厨房小工具'],
  ['收纳整理', '家居生活', '收纳盒、整理袋'],
  ['家用电器', '家居生活', '小家电'],
  ['宠物喂养', '宠物用品', '喂食器、水碗'],
  ['宠物清洁', '宠物用品', '梳毛、清洁用品'],
  ['健身器材', '运动户外', '瑜伽、力量训练'],
  ['露营装备', '运动户外', '帐篷、露营灯'],
  ['美容仪器', '美妆个护', '洁面仪、美容仪'],
  ['个人护理', '美妆个护', '剃须刀、电吹风'],
  ['车载电子', '汽车配件', '支架、充电'],
  ['车内饰品', '汽车配件', '脚垫、挂件'],
  ['益智玩具', '母婴玩具', '积木、拼图'],
  ['喂养用品', '母婴玩具', '餐具、水杯'],
]

export const categories: Category[] = [
  ...level1.map((name, i) => ({
    id: i + 1,
    name,
    code: `BRD0${i + 1}0000`,
    description: '',
    parentId: null,
    parentName: '-',
    level: 1,
    status: 'enabled' as EnableStatus,
    createdAt: dateOf(i),
    updatedAt: updateOf(i),
    updatedBy: updaterOf(i),
  })),
  ...level2Seeds.map(([name, parentName, description], i) => {
    const parent = level1.indexOf(parentName as (typeof level1)[number]) + 1
    return {
      id: level1.length + i + 1,
      name,
      code: `BRD0${parent}0${String(i + 1).padStart(3, '0')}`,
      description,
      parentId: parent,
      parentName,
      level: 2,
      status: statusOf(i),
      createdAt: dateOf(i + 1),
      updatedAt: updateOf(i + 1),
      updatedBy: updaterOf(i + 1),
    }
  }),
]

// ---------------- 属性 ----------------
const attributeSeeds = [
  ['颜色', '红色-red; 蓝色-blue; 黑色-black; 白色-white'],
  ['尺码', 'S-s; M-m; L-l; XL-xl; XXL-xxl'],
  ['材质', 'ABS-abs; 硅胶-silicone; 不锈钢-ss; TPE-tpe'],
  ['插头类型', '美规-us; 欧规-eu; 英规-uk; 澳规-au; 日规-jp'],
  ['包装方式', '彩盒-box; 牛皮纸盒-kraft; 气泡袋-bubble; 吸塑-blister'],
  ['认证类型', 'CE-ce; FCC-fcc; RoHS-rohs; UL-ul; PSE-pse'],
  ['适用年龄', '0-3岁-age03; 3-6岁-age36; 6-12岁-age612; 成人-adult'],
  ['防水等级', 'IPX4-ipx4; IPX5-ipx5; IPX6-ipx6; IPX7-ipx7'],
  ['充电接口', 'Type-C-typec; Micro-USB-micro; Lightning-lightning; 无线-wireless'],
  ['产品等级', 'A级-a; B级-b; C级-c'],
  ['季节属性', '春-spring; 夏-summer; 秋-autumn; 冬-winter'],
  ['风格', '简约-simple; 北欧-nordic; 复古-retro; 卡通-cartoon'],
  ['容量', '300ml-c300; 500ml-c500; 1L-c1000'],
  ['电池容量', '1000mAh-b1000; 2000mAh-b2000; 5000mAh-b5000'],
  ['灯光模式', '暖光-warm; 白光-white; 三色-tricolor'],
  ['套装规格', '单只装-single; 两只装-double; 家庭装-family'],
] as const

export const attributes: Attribute[] = attributeSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  values: s[1],
  status: statusOf(i),
  createdAt: dateOf(i + 4),
  updatedAt: updateOf(i + 4),
  updatedBy: updaterOf(i + 4),
}))

// ---------------- 商品管理（平台同步） ----------------
const goodsTitleSeeds = [
  'Wireless Earbuds Bluetooth 5.3 with Noise Cancelling Mic',
  'Portable Mini Handheld Fan USB Rechargeable 3 Speeds',
  'Automatic Pet Feeder WiFi with App Control 4L',
  'Folding Yoga Mat TPE 8mm Non-Slip Exercise Mat',
  'LED Makeup Mirror with 3 Color Lighting Touch Control',
  'Magnetic Car Phone Mount 360 Rotation Dashboard',
  'Kids Building Blocks Set 120 PCS Large Particles',
  'Insulated Tumbler 500ml Stainless Steel Travel Mug',
  'Smart Body Fat Scale Bluetooth with App High Precision',
  'Solar Camping Lantern 3 Brightness Modes Rechargeable',
  'Electric Shaver for Men Waterproof Type-C Rechargeable',
  'Pet Grooming Brush Self Cleaning Slicker Brush',
  'Wireless Charger 15W Fast Charging Pad Ultra Slim',
  'Digital Kitchen Scale Waterproof High Accuracy',
  'Baby Silicone Plate Divided Suction Toddler Plate',
  'Car Vacuum Cleaner Cordless Handheld High Power',
  'Massage Gun Deep Tissue Quiet 4 Speed Levels',
  'Video Doorbell 1080P with Motion Detection',
] as const

const shopNames = ['Starfitness-US', 'Healthy Win-US', 'Starfitness-CA', 'Healthy Win-DE'] as const
const countryList = ['美国', '美国', '加拿大', '德国'] as const

export const goodsList: Goods[] = goodsTitleSeeds.map((title, i) => ({
  id: i + 1,
  asin: `B0${String(9000000 + i * 137).slice(0, 7)}X`,
  parentAsin: i % 3 === 0 ? '' : `B0${String(8000000 + Math.floor(i / 3) * 731).slice(0, 7)}P`,
  sellerSku: `${['SF', 'HW'][i % 2]}-${String(2200 + i)}-${['BK', 'WH', 'BL'][i % 3]}`,
  saleStatus: i % 7 === 5 ? '下架' : '在售',
  fnsku: i % 4 === 3 ? '' : `X00${String(1000 + i * 13)}ZZ`,
  title,
  shop: shopNames[i % 4],
  country: countryList[i % 4],
  channel: i % 4 === 3 ? 'FBM' : 'FBA',
  skuName: i % 5 === 4 ? '' : `${products[i]?.sku ?? ''} / ${products[i]?.nameCn ?? ''}`,
  brand: productSeeds[i % productSeeds.length][3],
  category: productSeeds[i % productSeeds.length][2],
  price: [19.99, 25.99, 45.99, 15.99, 32.99, 12.99, 28.99, 21.99][i % 8],
  salePrice: i % 3 === 0 ? [15.99, 19.99, 39.99][i % 3] : null,
  salesRank: `#${(134180 + i * 8731).toLocaleString()} in ${['Electronics', 'Home & Kitchen', 'Pet Supplies', 'Sports & Outdoors'][i % 4]}`,
  rating: Math.round((3 + (i % 20) / 10) * 10) / 10,
  salesOwner: i % 5 === 4 ? '' : owners[i % 4],
  linkStatus: i % 5 === 4 ? '未关联' : '已关联',
  status: statusOf(i),
  createdAt: dateOf(i + 3),
  updatedAt: updateOf(i + 3),
}))

// ---------------- 用户管理 ----------------
const userSeeds = [
  ['admin', '系统管理员', '子管理员', 'IT 信息部', '全部数据权限', 'IT 管理', ''],
  ['Tina', '李云', '运营', '销售部/运营组', '运营数据权限', '销售', '陈雪'],
  ['zhangwei', '张伟', '产品开发', '产品中心', '产品数据权限', '产品经理', '王淑芬'],
  ['lina', '李娜', '产品开发', '产品中心/开发组', '产品数据权限', '开发专员', '张伟'],
  ['wangqiang', '王强', '运营', '销售部/亚马逊组', '运营数据权限', '运营经理', '刘志远'],
  ['liumin', '刘敏', '产品开发', '产品中心/设计组', '产品数据权限', '设计主管', '张伟'],
  ['zhaomin', '赵敏', '运营', '销售部/新平台组', '运营数据权限', '运营专员', '刘志远'],
  ['zhoukai', '周凯', '采购', '供应链中心/采购部', '采购数据权限', '采购主管', '黄国栋'],
  ['wulei', '吴磊', '仓储', '供应链中心/仓储物流部', '仓储数据权限', '仓管员', '黄国栋'],
  ['zhengshuang', '郑爽', '品质', '供应链中心/品质部', '品质数据权限', 'QC', '黄国栋'],
  ['sunhao', '孙浩', '财务', '财务中心', '财务数据权限', '会计', '王淑芬'],
  ['caoying', '曹颖', '人事', '人力行政中心', '组织数据权限', 'HRBP', '王淑芬'],
  ['xiaozhan', '肖战', '子管理员', 'IT 信息部', '全部数据权限', '开发工程师', ''],
  ['hejun', '何俊', '采购', '供应链中心/采购部', '采购数据权限', '采购员', '周凯'],
  ['xujing', '许静', '运营', '销售部/亚马逊组', '运营数据权限', '运营专员', '王强'],
  ['dengchao', '邓超', '物流', '供应链中心/仓储物流部', '物流数据权限', '物流专员', '吴磊'],
  ['liuzhiyuan', '刘志远', '管理层', '销售部', '管理层数据权限', '销售总监', '陈建国'],
  ['huangguodong', '黄国栋', '管理层', '供应链中心', '管理层数据权限', '供应链总监', '陈建国'],
  ['wangshufen', '王淑芬', '管理层', '总经办', '管理层数据权限', '总经理', '陈建国'],
  ['chenxue', '陈雪', '运营', '销售部', '运营数据权限', '销售主管', '刘志远'],
] as const

export const users: User[] = userSeeds.map((s, i) => {
  const thirdPartyAuthList: { platform: string; externalId: string }[] = []
  if (i % 3 === 0) {
    thirdPartyAuthList.push({ platform: '领星', externalId: `10${String(18 + i)}` })
    thirdPartyAuthList.push({ platform: '飞书', externalId: `ou_${String(1000 + i * 37)}` })
  } else if (i % 3 === 1) {
    thirdPartyAuthList.push({ platform: '飞书', externalId: `ou_${String(1000 + i * 37)}` })
  }

  return {
    id: i + 1,
    username: s[0],
    realName: s[1],
    phone: `159${String(20000000 + i * 379137).slice(0, 8)}`,
    password: `Mkk@${String(2024 + (i % 3))}`,
    email: `${s[0].toLowerCase()}@maikeke.com`,
    role: s[2],
    dept: s[3],
    dataPermGroup: s[4],
    position: s[5],
    supervisor: s[6],
    thirdPartyAuth: thirdPartyAuthList,
    status: statusOf(i),
    createdAt: dateOf(i + 8),
    updatedAt: updateOf(i + 8),
  }
})

// ---------------- 部门管理 ----------------
interface DeptSeed {
  name: string
  parent: string | null
  leaders: string
}
const deptSeeds: DeptSeed[] = [
  { name: '麦可可集团', parent: null, leaders: '陈建国' },
  { name: '总经办', parent: '麦可可集团', leaders: '王淑芬' },
  { name: '产品中心', parent: '麦可可集团', leaders: '张伟' },
  { name: '开发组', parent: '产品中心', leaders: '李娜' },
  { name: '设计组', parent: '产品中心', leaders: '刘敏' },
  { name: '销售部', parent: '麦可可集团', leaders: '刘志远, 陈雪' },
  { name: '亚马逊组', parent: '销售部', leaders: '王强' },
  { name: '运营组', parent: '销售部', leaders: '陈雪' },
  { name: '新平台组', parent: '销售部', leaders: '赵敏' },
  { name: '供应链中心', parent: '麦可可集团', leaders: '黄国栋' },
  { name: '采购部', parent: '供应链中心', leaders: '周凯' },
  { name: '仓储物流部', parent: '供应链中心', leaders: '吴磊' },
  { name: '品质部', parent: '供应链中心', leaders: '郑爽' },
  { name: '财务中心', parent: '麦可可集团', leaders: '孙浩' },
  { name: '人力行政中心', parent: '麦可可集团', leaders: '曹颖' },
  { name: 'IT 信息部', parent: '麦可可集团', leaders: '肖战' },
]

export const departments: Department[] = deptSeeds.map((s, i) => {
  const parentIndex = s.parent ? deptSeeds.findIndex((d) => d.name === s.parent) : -1
  return {
    id: i + 1,
    name: s.name,
    parentId: parentIndex === -1 ? null : parentIndex + 1,
    parentName: s.parent ?? '-',
    leader: s.leaders,
    memberCount: s.parent === null ? 128 : 4 + ((i * 7) % 26),
    status: statusOf(i + 1),
    createdAt: dateOf(i + 6),
    updatedAt: updateOf(i + 6),
  }
})

// ---------------- 角色管理 ----------------
const roleSeeds = [
  ['子管理员', '系统内置子管理员角色，拥有部分管理权限'],
  ['采购', '维护供应商资料，处理采购业务单据'],
  ['物流', '维护物流商资料与物流渠道信息'],
  ['运营', '管理商品、店铺及销售相关数据'],
  ['售后', '查看商品与订单信息，处理售后'],
  ['财务', '维护公司主体资料，查看财务相关数据'],
  ['管理层', '查看全部模块数据报表，不可修改基础配置'],
  ['产品开发', '维护 SKU/SPU、品牌、分类、属性等产品主数据'],
  ['仓储', '维护仓库资料，处理出入库业务'],
  ['人事', '管理用户、部门与组织架构'],
  ['品质', '查看产品与供应商资料，维护质检记录'],
  ['数据分析师', '只读访问全部业务数据，用于报表分析'],
  ['客服', '查看商品与订单信息，处理售后'],
] as const

export const roles: Role[] = roleSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  description: s[1],
  isSystem: i === 0,
  status: statusOf(i + 2),
  createdAt: dateOf(i + 4),
  updatedAt: updateOf(i + 4),
  updatedBy: updaterOf(i + 4),
}))

// ---------------- 数据权限 ----------------
const dataPermSeeds = [
  ['管理层数据权限', '全部数据权限', '刘志远，黄国栋，王淑芬'],
  ['运营数据权限', '销售与商品数据，限所属店铺', '李云，王强，许静，赵敏'],
  ['产品数据权限', '产品主数据的查看与维护', '张伟，李娜，刘敏'],
  ['采购数据权限', '供应商与采购数据，限本部门', '周凯，何俊'],
  ['仓储数据权限', '仓库与库存数据，限指定仓库', '吴磊'],
  ['物流数据权限', '物流商与物流渠道数据', '邓超'],
  ['财务数据权限', '公司主体与财务数据', '孙浩'],
  ['组织数据权限', '用户、部门、角色数据', '曹颖'],
  ['品质数据权限', '产品与供应商资料（只读）', '郑爽'],
  ['分析只读权限', '全部业务数据只读', '陈木'],
  ['客服受限权限', '商品数据只读，限指定店铺', '陈雪'],
  ['实习生权限', '产品资料只读', '陈实习'],
  ['审计临时权限', '公司主体与供应商资料只读', '外审王五'],
  ['IT 运维权限', '系统配置数据，不含业务数据', '肖战'],
  ['全部数据权限', '系统全部数据的完全访问', '系统管理员，肖战'],
] as const

export const dataPermissions: DataPermission[] = dataPermSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  description: s[1],
  members: s[2],
  status: statusOf(i + 3),
  createdAt: dateOf(i + 5),
  updatedAt: updateOf(i + 5),
  updatedBy: updaterOf(i + 5),
}))

// ---------------- 店铺管理 ----------------
const shopSeeds: ReadonlyArray<
  readonly [string, string, string, string, string, string, string, string, string, string]
> = [
  ['Starfitness-US', 'Amazon SC', '北美', '美国', 'S', 'GREAT', '运营中', '电商', 'FitLife', '香港汇拢'],
  ['Healthy Win-US', 'Amazon SC', '北美', '美国', 'A', 'GREAT', '运营中', '电商', 'SoundMax', '香港汇拢'],
  ['Starfitness-CA', 'Amazon SC', '北美', '加拿大', 'A', 'GOOD', '运营中', '电商', 'FitLife', 'MKK Canada'],
  ['Healthy Win-DE', 'Amazon SC', '欧洲', '德国', 'B', 'GOOD', '运营中', '电商', 'SoundMax', 'MKK Europe'],
  ['Starfitness-UK', 'Amazon SC', '欧洲', '英国', 'A', 'GREAT', '运营中', '电商', 'FitLife', 'MKK UK'],
  ['GlowUp-Official', 'Amazon VC', '北美', '美国', 'S', 'GREAT', '运营中', '品牌', 'GlowUp', '深圳麦可可'],
  ['PetCare-US', 'Amazon SC', '北美', '美国', 'B', 'FAIR', '申诉中', '电商', 'PetCare', '香港汇拢'],
  ['KidJoy-JP', 'Amazon SC', '亚太', '日本', 'B', 'GOOD', '运营中', '电商', 'KidJoy', 'MKK Japan'],
  ['CoolBreeze-US', 'Amazon SC', '北美', '美国', 'A', 'GREAT', '运营中', '电商', 'CoolBreeze', '深圳麦可可'],
  ['ThermoKing-EU', 'Amazon SC', '欧洲', '德国', 'B', 'GOOD', '运营中', '电商', 'ThermoKing', 'MKK Europe'],
  ['DriveMate-US', 'Amazon SC', '北美', '美国', 'A', 'GREAT', '运营中', '电商', 'DriveMate', '香港汇拢'],
  ['Starfitness-AU', 'Amazon SC', '亚太', '澳大利亚', 'B', 'GOOD', '运营中', '电商', 'FitLife', 'MKK Australia'],
  ['HomeEase-US', 'Amazon SC', '北美', '美国', 'C', 'FAIR', '申诉中', '电商', 'HomeEase', '深圳麦可可'],
  ['TechNova-US', 'Amazon SC', '北美', '美国', 'A', 'GREAT', '运营中', '品牌', 'TechNova', '香港汇拢'],
  ['BeautyLab-FR', 'Amazon SC', '欧洲', '法国', 'B', 'GOOD', '运营中', '电商', 'BeautyLab', 'MKK Europe'],
  ['CampGo-US', 'Amazon SC', '北美', '美国', 'A', 'GREAT', '运营中', '电商', 'CampGo', '深圳麦可可'],
] as const

export const shops: Shop[] = shopSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  code: `AZ${String(123456 + i)}`,
  sellerId: `A1${String(30000000 + i * 4173).slice(0, 3)}JY8JL41GDR${String.fromCharCode(65 + (i % 26))}`,
  platform: s[1],
  region: s[2],
  country: s[3],
  level: s[4],
  healthRating: s[5],
  healthScore: s[5] === 'GREAT' ? 900 + i * 5 : s[5] === 'GOOD' ? 700 + i * 5 : 450 + i * 5,
  shopStatus: s[6],
  progress: s[6] === '申诉中' ? '申诉中' : '正常运营',
  businessLine: s[7],
  brand: s[8],
  amazonRecord: i % 3 === 0 ? '品牌备案' : '品牌授权',
  salesEntity: s[9],
  registerEntity: s[9],
  warehouse: `${s[0].split('-')[0]}-NA`,
  authStatus: i % 8 === 7 ? '授权过期' : '正常同步',
  status: statusOf(i),
  createdAt: dateOf(i + 7),
  updatedAt: updateOf(i + 7),
  updatedBy: updaterOf(i + 7),
}))

// ---------------- 公司主体 ----------------
const companySeeds = [
  ['深圳麦可可科技有限公司', '深圳麦可可', 'MKK Technology Co., Ltd.', '91440300MA5F00001X'],
  ['香港汇拢国际贸易有限公司', '香港汇拢', 'HK Huilong International Ltd.', ''],
  ['深圳市恒晟供应链有限公司', '恒晟供应链', 'Hengsheng SCM Co., Ltd.', '91440300MA5F00002Y'],
  ['MKK Technology Inc.', 'MKK US', 'MKK Technology Inc.', ''],
  ['MKK Europe GmbH', 'MKK Europe', 'MKK Europe GmbH', ''],
  ['深圳前海麦禾电商有限公司', '前海麦禾', 'Maihe E-commerce Co., Ltd.', '91440300MA5F00003Z'],
  ['MKK Japan 株式会社', 'MKK Japan', 'MKK Japan K.K.', ''],
  ['广州麦晟贸易有限公司', '广州麦晟', 'Maisheng Trading Co., Ltd.', '91440101MA5F00004A'],
  ['MKK UK Limited', 'MKK UK', 'MKK UK Limited', ''],
  ['东莞市可可电子科技有限公司', '东莞可可', 'Keke Electronics Co., Ltd.', '91441900MA5F00005B'],
  ['MKK Australia Pty Ltd', 'MKK AU', 'MKK Australia Pty Ltd', ''],
  ['深圳市麦氏进出口有限公司', '麦氏进出口', 'Maishi Import & Export Co., Ltd.', '91440300MA5F00006C'],
  ['MKK Canada Corp.', 'MKK CA', 'MKK Canada Corp.', ''],
  ['海南麦可可跨境电商有限公司', '海南麦可可', 'Hainan MKK Cross-border Co., Ltd.', '91460000MA5F00007D'],
  ['MKK Singapore Pte. Ltd.', 'MKK SG', 'MKK Singapore Pte. Ltd.', ''],
] as const

export const companies: Company[] = companySeeds.map((s, i) => ({
  id: i + 1,
  code: `CO${String(10001 + i).slice(1)}`,
  fullName: s[0],
  shortName: s[1],
  nameEn: s[2],
  creditCode: s[3],
  status: statusOf(i),
  createdAt: dateOf(i + 5),
  updatedAt: updateOf(i + 5),
}))

// ---------------- 银行信息 ----------------
// [账户类型, 账户类别, 开户银行, 账户名称, 账号, 币种, 余额, 备注]
const bankAccountSeeds: ReadonlyArray<
  readonly [string, string, string, string, string, string, number, string]
> = [
  ['银行', '一般户', '汇丰银行', '深圳市暖壳科技', '123456', 'CNY', 1000, '这是一条备注'],
  ['第三方平台', '其他', 'pingpong', '深圳市暖壳科技', 'PP123456', 'USD', 1000, '这是一条备注'],
  ['银行', '基本户', '中国银行', '深圳麦可可科技有限公司', '6217000010012345678', 'CNY', 258000.5, '国内付款主账户'],
  ['银行', '一般户', '招商银行', '深圳麦可可科技有限公司', '6225880010011122334', 'CNY', 86000, '一般结算户'],
  ['第三方平台', '其他', 'PingPong', '香港汇拢国际贸易有限公司', 'PP88990011', 'USD', 45230.25, '海外收款优选'],
  ['第三方平台', '其他', 'P卡', '香港汇拢国际贸易有限公司', 'PC77881234', 'USD', 12800, '备用第三方账户'],
  ['银行', '一般户', '汇丰银行', '香港汇拢国际贸易有限公司', 'HSBC0011223344', 'USD', 98500, '香港一般户'],
  ['银行', '基本户', '工商银行', '深圳市恒晟供应链有限公司', '6222021001012345678', 'CNY', 156000, '供应链结算'],
  ['银行', '一般户', '渣打银行', 'MKK Technology Inc.', 'SCB9988776655', 'USD', 67200.8, '美国主体账户'],
  ['第三方平台', '其他', 'Payoneer', 'MKK Europe GmbH', 'PO55667788', 'EUR', 33450, '欧洲收款'],
  ['银行', '一般户', '建设银行', '深圳前海麦禾电商有限公司', '6217001001023456789', 'CNY', 42100, '电商结算户'],
  ['银行', '其他', '花旗银行', 'MKK Japan 株式会社', 'CITI1122334455', 'JPY', 2500000, '日本本地户'],
  ['银行', '一般户', '农业银行', '广州麦晟贸易有限公司', '6228480010012345678', 'CNY', 18900.3, ''],
  ['第三方平台', '其他', 'PingPong', 'MKK UK Limited', 'PPUK334455', 'GBP', 15680, '英国收款'],
  ['银行', '基本户', '交通银行', '东莞市可可电子科技有限公司', '6222600010012345678', 'CNY', 73400, '工厂付款户'],
] as const

export const bankAccounts: BankAccount[] = bankAccountSeeds.map((s, i) => ({
  id: i + 1,
  code: `BA${String(i + 1).padStart(4, '0')}`,
  accountType: s[0],
  accountCategory: s[1],
  bankName: s[2],
  accountName: s[3],
  accountNo: s[4],
  currency: s[5],
  balance: s[6],
  remark: s[7],
  createdBy: '蜡笔小新',
  status: statusOf(i),
  createdAt: dateOf(i + 2),
  updatedAt: updateOf(i + 2),
  updatedBy: '蜡笔小新',
}))

// ---------------- 银行流水 ----------------
// [银行账户下标, 交易类型, 金额, 单据类型, 关联单号, 单据备注]
const bankFlowSeeds: ReadonlyArray<
  readonly [number, string, number, string, string, string]
> = [
  [0, '初始金额', 1000, '初始入账', '', '账户开立初始入账'],
  [0, '出金', -100, '应付款', 'FK2405100002', '采购货款支付'],
  [0, '入金', 200, '应收款', 'SK2405100002', '客户回款'],
  [0, '作废', 0, '应付款', 'FK2405100003', '单据作废冲回'],
  [1, '初始金额', 1000, '初始入账', '', '第三方账户初始金额'],
  [1, '入金', 500, '应收款', 'SK2405110001', '平台结算入账'],
  [1, '出金', -150.5, '应付款', 'FK2405110001', '服务费支出'],
  [2, '初始金额', 200000, '初始入账', '', '基本户开立'],
  [2, '出金', -12000, '应付款', 'FK2405120001', '供应商货款'],
  [2, '入金', 70000.5, '应收款', 'SK2405120001', '销售回款'],
  [3, '初始金额', 80000, '初始入账', '', '一般户开立'],
  [3, '出金', -5000, '应付款', 'FK2405130001', '运费支付'],
  [3, '入金', 11000, '应收款', 'SK2405130001', '分销回款'],
  [4, '初始金额', 40000, '初始入账', '', 'PingPong 初始'],
  [4, '入金', 8230.25, '应收款', 'SK2405140001', '跨境收款'],
  [4, '出金', -3000, '应付款', 'FK2405140001', '提现至银行'],
  [5, '初始金额', 10000, '初始入账', '', 'P卡初始'],
  [5, '入金', 3800, '应收款', 'SK2405150001', '广告退款'],
  [6, '初始金额', 90000, '初始入账', '', '香港一般户'],
  [6, '出金', -1500, '应付款', 'FK2405160001', '香港本地费用'],
  [6, '入金', 10000, '应收款', 'SK2405160001', '海外客户付款'],
  [7, '初始金额', 150000, '初始入账', '', '供应链账户'],
  [7, '出金', -8000, '应付款', 'FK2405170001', '仓储费'],
  [7, '入金', 14000, '应收款', 'SK2405170001', '服务费收入'],
  [8, '初始金额', 60000, '初始入账', '', '美国主体'],
  [8, '入金', 9200.8, '应收款', 'SK2405180001', 'Amazon 结算'],
  [8, '出金', -2000, '应付款', 'FK2405180001', '仓储物流费'],
] as const

function flowDateOf(index: number): string {
  const base = new Date('2024-05-10T00:00:00').getTime()
  return new Date(base + (index % 12) * 24 * 3600 * 1000).toISOString().slice(0, 10)
}

export const bankFlows: BankFlow[] = (() => {
  const balances = new Map<number, number>()
  return bankFlowSeeds.map((s, i) => {
    const account = bankAccounts[s[0]]
    const prev = balances.get(s[0]) ?? 0
    const next = Number((prev + s[2]).toFixed(2))
    balances.set(s[0], next)
    const operatedAt = `${flowDateOf(i)} ${String(10 + (i % 8)).padStart(2, '0')}:${String((i * 7) % 60).padStart(2, '0')}:00`
    return {
      id: i + 1,
      flowNo: `LS260105${String(i + 1).padStart(4, '0')}`,
      bankCode: account.code,
      bankName: account.bankName,
      accountName: account.accountName,
      accountNo: account.accountNo,
      currency: account.currency,
      txType: s[1],
      txDate: flowDateOf(i),
      amount: s[2],
      balance: next,
      docType: s[3],
      relatedNo: s[4],
      docRemark: s[5],
      operator: '蜡笔小新',
      operatedAt,
      status: 'enabled' as const,
      createdAt: new Date(operatedAt.replace(' ', 'T')).toISOString(),
      updatedAt: new Date(operatedAt.replace(' ', 'T')).toISOString(),
      updatedBy: '蜡笔小新',
      remark: s[5],
    }
  })
})()

// ---------------- 汇率维护 ----------------
// [日期偏移天数, 币种, 汇率, 创建人]
const exchangeRateSeeds: ReadonlyArray<readonly [number, string, number, string]> = [
  [0, 'USD', 7.2887, '系统更新'],
  [0, 'HKD', 0.8716, '系统更新'],
  [0, 'EUR', 7.9124, '系统更新'],
  [0, 'GBP', 9.2451, '系统更新'],
  [1, 'USD', 7.2912, '系统更新'],
  [1, 'HKD', 0.8721, '系统更新'],
  [1, 'EUR', 7.9058, '蜡笔小新'],
  [1, 'GBP', 9.2388, '系统更新'],
  [2, 'USD', 7.2755, '系统更新'],
  [2, 'JPY', 0.0486, '系统更新'],
  [2, 'EUR', 7.8892, '系统更新'],
  [3, 'USD', 7.2698, '蜡笔小新'],
  [3, 'HKD', 0.8695, '系统更新'],
  [3, 'GBP', 9.2103, '系统更新'],
  [4, 'USD', 7.2801, '系统更新'],
  [4, 'EUR', 7.9011, '系统更新'],
  [5, 'USD', 7.2950, '系统更新'],
  [5, 'HKD', 0.8740, '蜡笔小新'],
  [5, 'JPY', 0.0491, '系统更新'],
  [6, 'USD', 7.3012, '系统更新'],
  [6, 'EUR', 7.9205, '系统更新'],
  [6, 'GBP', 9.2688, '系统更新'],
] as const

export const exchangeRates: ExchangeRate[] = exchangeRateSeeds.map((s, i) => {
  const rateDate = new Date('2025-02-26T00:00:00')
  rateDate.setDate(rateDate.getDate() - s[0])
  const dateStr = rateDate.toISOString().slice(0, 10)
  const createdAt = `${dateStr}T09:${String(10 + (i % 40)).padStart(2, '0')}:00.000Z`
  const updatedAt =
    i % 3 === 0
      ? `${dateStr}T14:${String(20 + (i % 30)).padStart(2, '0')}:00.000Z`
      : createdAt
  return {
    id: i + 1,
    rateDate: dateStr,
    currency: s[1],
    rate: s[2],
    createdBy: s[3],
    status: 'enabled' as const,
    createdAt,
    updatedAt,
    updatedBy: i % 3 === 0 ? '蜡笔小新' : s[3],
  }
})

// ---------------- 供应商资料 ----------------
const supplierSeeds = [
  ['深圳市华声电子有限公司', '华声电子'],
  ['东莞市精铸模具制品厂', '精铸模具'],
  ['广州优品包装材料有限公司', '优品包装'],
  ['深圳市锐光光电科技有限公司', '锐光光电'],
  ['佛山市顺发五金制品有限公司', '顺发五金'],
  ['中山市良匠家居用品有限公司', '良匠家居'],
  ['宁波市海纳塑业有限公司', '海纳塑业'],
  ['深圳市诚芯半导体有限公司', '诚芯半导体'],
  ['东莞市織彩纺织品有限公司', '織彩纺织'],
  ['温州市奥博鞋材有限公司', '奥博鞋材'],
  ['深圳市恒通电池科技有限公司', '恒通电池'],
  ['惠州市美程硅胶制品有限公司', '美程硅胶'],
  ['苏州市天工精密电子有限公司', '天工精密'],
  ['青岛海泰橡塑有限公司', '海泰橡塑'],
  ['深圳市迅捷线材有限公司', '迅捷线材'],
  ['杭州千羽纸品印刷有限公司', '千羽纸品'],
  ['深圳市百丽声学科技有限公司', '百丽声学'],
  ['科里科技有限公司', '科里科技'],
] as const

export const suppliers: Supplier[] = supplierSeeds.map((s, i) => ({
  id: i + 1,
  code: `SU${String(10001 + i).slice(1)}`,
  fullName: s[0],
  shortName: s[1],
  cooperation: i % 7 === 5 ? '暂停合作' : '合作中',
  changeStatus: i % 9 === 8 ? '变更中' : '已生效',
  linkedUsers: (i % 4) + 1,
  warehouse: i % 3 === 2 ? '' : `${s[1]}仓`,
  feishuGroup: i % 4 === 3 ? '' : `${s[1]}对接群`,
  buyer: ['周凯', '何俊'][i % 2],
  auditor: i % 3 === 0 ? '郑爽' : '',
  contact: ['何俊', '许静', '邓超', '曹颖', '李强'][i % 5],
  phone: `135${String(30000000 + i * 517391).slice(0, 8)}`,
  email: i % 3 === 2 ? '' : `contact${i + 1}@supplier.com`,
  status: statusOf(i),
  createdAt: dateOf(i + 3),
  updatedAt: updateOf(i + 3),
  updatedBy: updaterOf(i + 3),
}))

// ---------------- 物流商资料 ----------------
const logisticsSeeds = [
  ['乐天集运有限公司', '乐天集运', '17 TRACK'],
  ['递四方速递有限公司', '递四方', '17 TRACK'],
  ['云途物流有限公司', '云途物流', '17 TRACK'],
  ['燕文物流股份有限公司', '燕文物流', '17 TRACK'],
  ['顺丰国际物流有限公司', '顺丰国际', '官方 API'],
  ['DHL Express', 'DHL', '官方 API'],
  ['FedEx Corporation', 'FedEx', '官方 API'],
  ['UPS Inc.', 'UPS', '官方 API'],
  ['中外运物流有限公司', '中外运', '17 TRACK'],
  ['嘉里物流联网有限公司', '嘉里物流', '17 TRACK'],
  ['纵腾集团有限公司', '纵腾集团', 'AfterShip'],
  ['万邑通信息科技有限公司', '万邑通', 'AfterShip'],
  ['出口易物流有限公司', '出口易', '17 TRACK'],
  ['环世物流集团有限公司', '环世物流', '17 TRACK'],
  ['安骏物流有限公司', '安骏物流', '17 TRACK'],
  ['极兔国际物流有限公司', '极兔国际', 'AfterShip'],
  ['卓世物流有限公司', '卓世物流', '17 TRACK'],
] as const

export const logisticsList: Logistics[] = logisticsSeeds.map((s, i) => ({
  id: i + 1,
  code: `LG${String(10001 + i).slice(1)}`,
  fullName: s[0],
  shortName: s[1],
  cooperation: i % 7 === 5 ? '暂停合作' : '正常合作',
  linkedUsers: (i % 3) + 1,
  owner: ['李云', '邓超', '吴磊'][i % 3],
  trackPlatform: s[2],
  feishuGroup: i % 4 === 3 ? '' : `${s[1]}对接群`,
  contact: ['李强', '周凯', '吴磊', '孙浩'][i % 4],
  phone: `137${String(20000000 + i * 613577).slice(0, 8)}`,
  email: i % 3 === 2 ? '' : `service${i + 1}@logistics.com`,
  status: statusOf(i),
  createdAt: dateOf(i + 2),
  updatedAt: updateOf(i + 2),
  updatedBy: updaterOf(i + 2),
}))

// ---------------- 物流方案 ----------------
// [名称, 物流商, 运输方式, 渠道, 头程, 尾程, 出运截止, 发货地[], 目的国[], 货物属性[], 包税, 一般贸易]
const logisticsPlanSeeds: ReadonlyArray<
  readonly [
    string,
    string,
    string,
    string,
    string,
    string,
    string,
    readonly string[],
    readonly string[],
    readonly string[],
    string,
    string,
  ]
> = [
  ['京星限时达 - CUL', '乐天集运', '海派', '京星限时达', '船司-Matson', '卡车', '四截六开', ['深圳', '义乌'], ['美国'], ['普货'], '是', '否'],
  ['美森快船', '递四方', '快船', '美森正班 CLX', '船司-Matson', 'UPS', '三截五开', ['深圳', '广州'], ['美国', '加拿大'], ['普货'], '是', '是'],
  ['英国卡航', '云途物流', '卡航', '英国专线', '卡航', '卡车', '二截四开', ['义乌', '上海'], ['英国'], ['普货', '带电'], '是', '否'],
  ['美森海卡', '燕文物流', '海卡', '加拿大大海运', '船司-Matson', '卡车', '四截六开', ['深圳'], ['加拿大'], ['普货'], '否', '是'],
  ['欧盟铁路', '顺丰国际', '铁路', '欧盟铁路专线', '中欧班列', '卡派', '周五截周一开', ['义乌', '重庆'], ['德国', '法国'], ['普货'], '是', '是'],
  ['欧洲卡航', 'DHL', '卡航', '欧洲卡航专线', '卡航', 'DHL', '三截五开', ['深圳', '义乌'], ['德国', '荷兰'], ['普货', '敏感'], '是', '否'],
  ['美森限时达', 'FedEx', '快船', '美森限时达', '船司-Matson', 'FedEx', '二截四开', ['深圳', '宁波'], ['美国'], ['普货'], '是', '否'],
  ['大陆UPS红单', 'UPS', '红单', '大陆 UPS 红单', 'UPS', 'UPS', '当日截次日开', ['深圳', '上海', '广州'], ['美国', '加拿大'], ['普货', '文件'], '否', '否'],
  ['美国海派', '中外运', '海派', '美国海派经济线', '船司-ZIM', '卡车', '四截六开', ['深圳', '义乌'], ['美国'], ['普货'], '是', '是'],
  ['香港UPS红单', '嘉里物流', '红单', '香港 UPS 红单', 'UPS', 'UPS', '当日截次日开', ['香港'], ['美国', '英国'], ['普货', '文件'], '否', '否'],
  ['ZIM以星海卡', '纵腾集团', '海卡', 'ZIM 以星海卡', '船司-ZIM', '卡车', '三截五开', ['深圳', '宁波'], ['美国'], ['普货'], '是', '是'],
  ['美森加班海派', '万邑通', '海派', '美森加班海派', '船司-Matson', '卡车', '五截日开', ['深圳', '义乌'], ['美国'], ['普货', '带电'], '是', '否'],
  ['英国空派带电', '出口易', '空运', '英国空派带电', '空运', '皇家邮政', '当日截次日开', ['深圳', '广州'], ['英国'], ['带电'], '是', '否'],
  ['英国空派包税', '环世物流', '空运', '英国空派包税', '空运', '皇家邮政', '当日截次日开', ['义乌', '深圳'], ['英国'], ['普货'], '是', '否'],
  ['美森海派标准', '乐天集运', '海派', '美国海派标准线', '船司-Matson', '卡车', '四截六开', ['深圳', '义乌', '宁波'], ['美国'], ['普货'], '否', '是'],
] as const

const billingMethods = ['实重计费', '体积重计费', '取大计费'] as const
const weightRules = ['实重', '体积重', '实重与体积重取大'] as const

export const logisticsPlans: LogisticsPlan[] = logisticsPlanSeeds.map((s, i) => ({
  id: i + 1,
  code: `JX${String(i + 1).padStart(2, '0')}HP${String(i + 1).padStart(4, '0')}`,
  name: s[0],
  provider: s[1],
  transportMode: s[2],
  channel: s[3],
  firstCarrier: s[4],
  lastCarrier: s[5],
  cutoffTime: s[6],
  origins: [...s[7]],
  destinations: [...s[8]],
  cargoAttrs: [...s[9]],
  taxInclusive: s[10],
  generalTrade: s[11],
  billingMethod: billingMethods[i % billingMethods.length],
  volumeWeightRatio: String(167 + (i % 3) * 33),
  minVolume: i % 4 === 0 ? null : Number((0.1 + (i % 5) * 0.05).toFixed(2)),
  weightRule: weightRules[i % weightRules.length],
  volumeParam: String(6000 + (i % 4) * 1000),
  minWeight: i % 5 === 0 ? null : Number((0.5 + (i % 4) * 0.5).toFixed(1)),
  status: statusOf(i),
  createdAt: dateOf(i + 3),
  updatedAt: updateOf(i + 3),
  updatedBy: updaterOf(i + 3),
}))

// ---------------- 物流渠道 ----------------
const logisticsChannelSeeds: ReadonlyArray<readonly [string, string, number, number[]]> = [
  ['加拿大大海运', '海运；单独装柜到美国转温哥华、多伦多派', 30, [3, 8, 10]],
  ['美森正班 CLX', '美森正班 CLX；单独装柜到美国转温哥华、多伦多派', 25, [1, 6, 7]],
  ['英国专线', '英国空派 + 卡航组合渠道', 12, [2, 4, 13]],
  ['欧盟铁路专线', '中欧铁路整柜 + 末端派送', 35, [4, 5]],
  ['美国海派经济线', '美国海派经济渠道，适合低货值商品', 28, [8, 11]],
  ['香港 UPS 红单', '香港 UPS 红单快线，时效稳定', 5, [9]],
  ['ZIM 以星海卡', 'ZIM 以星海卡，性价比优选', 22, [10]],
  ['英国空派带电', '英国空派带电专线，含电池产品适用', 10, [12]],
  ['美森限时达', '美森限时达快船，旺季补货首选', 18, [6, 1]],
  ['欧洲卡航专线', '欧洲卡航整车，适合大件货物', 15, [5, 4]],
  ['大陆 UPS 红单', '大陆 UPS 红单，文件与小包适用', 4, [7]],
  ['美国海派标准线', '美国海派标准渠道，普货通用', 32, [8, 3]],
  ['英国空派包税', '英国空派包税，双清包税一口价', 11, [13, 2]],
  ['美森加班海派', '美森加班海派，旺季加班船期', 26, [11, 1]],
  ['欧盟铁路 + 卡航', '铁路 + 卡航联运，灵活配载', 20, [4, 5, 2]],
] as const

export const logisticsChannels: LogisticsChannel[] = logisticsChannelSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  description: s[1],
  estimatedDays: s[2],
  planIds: [...s[3]],
  status: statusOf(i),
  createdAt: dateOf(i + 4),
  updatedAt: updateOf(i + 4),
  updatedBy: updaterOf(i + 4),
}))

// ---------------- 仓库资料 ----------------
const warehouseSeeds: ReadonlyArray<readonly [string, string, string]> = [
  ['鑫创誉供应商仓', '华声电子', '广东省深圳市龙岗区坂田街道贝尔路 8 号'],
  ['深圳宝安中转仓', '', '广东省深圳市宝安区福永街道物流园 3 栋'],
  ['东莞虎门备货仓', '精铸模具', '广东省东莞市虎门镇龙眼工业区 12 号'],
  ['义乌国际仓', '', '浙江省金华市义乌市青口工业园区 6 号'],
  ['美西 LA 海外仓', '', '2350 E Walnut Ave, Fullerton, CA, USA'],
  ['美东 NJ 海外仓', '', '150 Docks Corner Rd, Dayton, NJ, USA'],
  ['英国曼城海外仓', '', 'Unit 5, Trafford Park, Manchester, UK'],
  ['德国法兰克福仓', '', 'Cargo City Süd, Frankfurt, Germany'],
  ['日本大阪海外仓', '', '大阪府堺市西区築港新町, Japan'],
  ['澳洲悉尼海外仓', '', '35 Britton St, Smithfield NSW, Australia'],
  ['良匠家居供应商仓', '良匠家居', '广东省中山市东凤镇同乐工业区'],
  ['恒通电池供应商仓', '恒通电池', '广东省深圳市光明区公明街道'],
  ['深圳福田退货仓', '', '广东省深圳市福田区华强北路 9 号'],
  ['美西退货处理仓', '', '18688 San Jose Ave, City of Industry, CA, USA'],
  ['加拿大多伦多仓', '', '80 Galaxy Blvd, Etobicoke, ON, Canada'],
  ['Starfitness-NA', '', '2350 E Walnut Ave, Fullerton, CA, USA'],
] as const

export const warehouses: Warehouse[] = warehouseSeeds.map((s, i) => ({
  id: i + 1,
  name: s[0],
  code: s[1] ? `WHSUP${String(101 + i)}` : `YH${String(123456 + i)}`,
  supplier: s[1] || '-',
  owner: ['吴磊', '邓超', '李云'][i % 3],
  address: s[2],
  contact: ['陈志强', '林晓东', '黄伟杰', '王丽华', 'Kevin Zhang'][i % 5],
  phone: `139${String(10000000 + i * 731234).slice(0, 8)}`,
  email: i % 3 === 2 ? '' : `wh${i + 1}@maikeke.com`,
  status: statusOf(i),
  createdAt: dateOf(i + 1),
  updatedAt: updateOf(i + 1),
}))

// ---------------- 数据字典 ----------------
const dictSeeds: ReadonlyArray<readonly [string, string, string, string]> = [
  ['UNITSYSTEM', '度量单位制', 'METRIC', '公制'],
  ['UNITSYSTEM', '度量单位制', 'IMPERIAL', '英制'],
  ['SKUSTATUS', 'SKU 状态', 'ENABLED', '启用'],
  ['SKUSTATUS', 'SKU 状态', 'DISABLED', '停用'],
  ['CHANNEL', '配送渠道', 'FBA', 'FBA'],
  ['CHANNEL', '配送渠道', 'FBM', 'FBM'],
  ['LINKSTATUS', '关联状态', 'LINKED', '已关联'],
  ['LINKSTATUS', '关联状态', 'UNLINKED', '未关联'],
  ['COOPSTATUS', '合作状态', 'COOPERATING', '合作中'],
  ['COOPSTATUS', '合作状态', 'SUSPENDED', '暂停合作'],
  ['COOPSTATUS', '合作状态', 'TERMINATED', '终止合作'],
  ['SHOPSTATUS', '店铺状态', 'OPERATING', '运营中'],
  ['SHOPSTATUS', '店铺状态', 'APPEALING', '申诉中'],
  ['SHOPLEVEL', '店铺等级', 'S', 'S 级'],
  ['SHOPLEVEL', '店铺等级', 'A', 'A 级'],
  ['SHOPLEVEL', '店铺等级', 'B', 'B 级'],
  ['SHOPLEVEL', '店铺等级', 'C', 'C 级'],
  ['PLATFORM', '销售平台', 'AMZSC', 'Amazon SC'],
  ['PLATFORM', '销售平台', 'AMZVC', 'Amazon VC'],
  ['UNIT', '计量单位', 'TAI', '台'],
  ['UNIT', '计量单位', 'GE', '个'],
  ['UNIT', '计量单位', 'TAO', '套'],
  ['UNIT', '计量单位', 'JIAN', '件'],
] as const

export const dictItems: DictItem[] = dictSeeds.map((s, i) => ({
  id: i + 1,
  dictCode: s[0],
  dictName: s[1],
  itemCode: s[2],
  itemName: s[3],
  sort: ((i % 5) + 1) * 10,
  status: statusOf(i),
  createdAt: dateOf(i + 9),
  updatedAt: updateOf(i + 9),
  updatedBy: updaterOf(i + 9),
  remark: i % 8 === 0 ? '系统内置' : undefined,
}))

// ---------------- 采购对账 ----------------
const reconcileStatuses: PurchaseReconcileStatus[] = [
  '待对账',
  '待对账',
  '待上传发票',
  '待上传发票',
  '待财务复核',
  '待财务复核',
  '已完成',
  '已完成',
  '待对账',
  '待上传发票',
  '待财务复核',
  '已完成',
]

function buildReconcileInbounds(i: number) {
  const base = 600 + (i % 3) * 100
  return [
    {
      inboundNo: `RK240508${String(i + 1).padStart(4, '0')}`,
      inboundDate: '2024-03-26',
      warehouse: i % 2 === 0 ? '深圳宝安仓' : '义乌中转仓',
      poNo: `PO240508${String(i + 1).padStart(4, '0')}`,
      poChangeNo: i % 3 === 0 ? `PP240508${String(i + 1).padStart(4, '0')}` : '',
      purchaseDate: '2024-02-26',
      sku: `HLA-${i + 1}`,
      skuName: '钢化膜渐变色',
      spu: 'HLA',
      spuName: '钢化膜',
      logisticsCode: String(123456 + i),
      category: '电子产品',
      brand: 'newlife',
      purchaseQty: base,
      inboundQty: Math.floor(base / 2),
    },
    {
      inboundNo: `RK240509${String(i + 1).padStart(4, '0')}`,
      inboundDate: '2024-03-28',
      warehouse: i % 2 === 0 ? '深圳宝安仓' : '义乌中转仓',
      poNo: `PO240508${String(i + 1).padStart(4, '0')}`,
      poChangeNo: '',
      purchaseDate: '2024-02-26',
      sku: `HLA-${i + 1}B`,
      skuName: '钢化膜透明色',
      spu: 'HLA',
      spuName: '钢化膜',
      logisticsCode: String(223456 + i),
      category: '电子产品',
      brand: 'newlife',
      purchaseQty: base,
      inboundQty: Math.floor(base / 2),
    },
  ]
}

function buildReconcileInvoices(i: number, entity: string, supplier: string, amount: number) {
  if (i % 4 === 0) return []
  const half = Number((amount / 2).toFixed(2))
  const excl = Number((half / 1.06).toFixed(2))
  const tax = Number((half - excl).toFixed(2))
  const invoiceNo = `No.1234${String(1 + i).padStart(4, '0')}`
  return [
    {
      invoiceNo,
      buyerEntity: entity,
      sellerEntity: supplier,
      itemName: '商品服务',
      unitPrice: excl,
      qty: 1,
      amountExclTax: excl,
      taxRate: 6,
      taxAmount: tax,
      amountInclTax: half,
    },
    {
      invoiceNo,
      buyerEntity: entity,
      sellerEntity: supplier,
      itemName: '商品服务',
      unitPrice: excl,
      qty: 1,
      amountExclTax: excl,
      taxRate: 6,
      taxAmount: tax,
      amountInclTax: half,
    },
  ]
}

function buildReconcileAttachments(i: number) {
  return [
    {
      type: '采购订单',
      name: `采购订单${i + 1}`,
      uploadedAt: '2022-02-02 12:12:12',
      terminal: '供应商协同端',
      operator: '联系人1',
    },
    {
      type: '收货入库单',
      name: `收货入库单${i + 1}`,
      uploadedAt: '2022-02-02 12:12:12',
      terminal: '供应商协同端',
      operator: '联系人2',
    },
  ]
}

function buildReconcileLogs(billNo: string, status: PurchaseReconcileStatus) {
  const logs = [
    {
      operatedAt: '2022-02-03 12:12:12',
      terminal: '供应商协同端',
      operator: '联系人1',
      action: '提交对账',
      detail: `对账单号【${billNo}】提交对账, 单据状态为【确认对账】`,
    },
  ]
  if (status === '待对账') return logs
  logs.push({
    operatedAt: '2022-02-03 14:12:12',
    terminal: '业务系统',
    operator: '采购人员',
    action: '确认对账',
    detail: `对账单号【${billNo}】确认对账, 单据状态为【待上传发票】`,
  })
  if (status === '待上传发票') return logs
  logs.push({
    operatedAt: '2022-02-04 10:12:12',
    terminal: '供应商协同端',
    operator: '联系人1',
    action: '上传发票',
    detail: `对账单号【${billNo}】上传发票, 单据状态为【待财务复核】`,
  })
  if (status === '待财务复核') return logs
  logs.push({
    operatedAt: '2022-02-05 16:12:12',
    terminal: '业务系统',
    operator: '财务人员',
    action: '财务复核',
    detail: `对账单号【${billNo}】财务复核, 单据状态为【已完成】`,
  })
  return logs
}

export const purchaseReconciles: PurchaseReconcile[] = reconcileStatuses.map((docStatus, i) => {
  const entity = companies[i % Math.min(companies.length, 5)].fullName
  const supplier = suppliers[i % Math.min(suppliers.length, 6)]
  const amount = Number((9048 + i * 320.5).toFixed(4))
  const billNo = `SDZ2024052${String(i + 1).padStart(4, '0')}`
  const invoices = buildReconcileInvoices(i, entity, supplier.fullName, amount)
  const periodMonth = String(((3 + i) % 12) + 1).padStart(2, '0')
  return {
    id: i + 1,
    billNo,
    period: `2024-${periodMonth}`,
    docStatus,
    purchaseEntity: entity,
    supplierName: supplier.fullName,
    settlement: i % 2 === 0 ? '月结 60天' : '月结 30天',
    inboundAmount: amount,
    reconcileAmount: amount,
    invoiceNo: invoices[0]?.invoiceNo ?? '',
    currency: 'CNY',
    contact: supplier.contact || '李云',
    phone: supplier.phone || '13112341234',
    buyer: supplier.buyer || '采购员1',
    remark: i % 3 === 0 ? '这是一条单据备注' : '',
    inbounds: buildReconcileInbounds(i),
    invoices,
    attachments: buildReconcileAttachments(i),
    logs: buildReconcileLogs(billNo, docStatus),
    status: 'enabled',
    createdAt: dateOf(i),
    updatedAt: updateOf(i),
    updatedBy: updaterOf(i),
  }
})

// ---------------- 补货需求单 ----------------
import type {
  PurchaseRequisitionAttachment,
  PurchaseRequisitionItem,
  PurchaseRequisitionLog,
} from '@/types'

const requisitionStatuses: PurchaseRequisitionStatus[] = [
  '草稿',
  '草稿',
  '草稿',
  '草稿',
  '草稿',
  '草稿',
  '草稿',
  '待审批',
  '待审批',
  '待审批',
  '待审批',
  '待审批',
  '待审批',
  '待采购',
  '待采购',
  '待采购',
  '待采购',
  '待采购',
  '采购中',
  '采购中',
  '采购中',
  '采购中',
  '采购中',
  '已完成',
  '已完成',
  '已完成',
  '已完成',
  '已完成',
  '已退回',
  '已退回',
  '已退回',
  '已退回',
  '已退回',
  '已作废',
  '已作废',
  '已作废',
  '已作废',
  '已作废',
]

/** 申请理由候选项 */
const applyReasons = [
  '提前备货',
  '补安全库存',
  '大促备货',
  '新品首批下单',
  '替代缺货 SKU',
  '客户指定补货',
  '补货至目标库存',
  '季节性备货',
]

/** 单据负责人候选项（与产品/物流的负责人区分） */
const docOwners = ['艾丰贤', '陈青梅', '王芳', '李云', '邓超']
/** 采购负责人候选项 */
const buyerNames = ['艾丰贤', '周凯', '何俊', '李云', '邓超', '陈青梅', '孙浩']

/** 需求商品行数据源：[SKU, 中文品名, SPU, 中文款名, 物料编码, 分类, 品牌, 单箱数量] */
const requisitionSkuSeeds: ReadonlyArray<
  readonly [string, string, string, string, string, string, string, number]
> = [
  ['HLA-1', '钢化膜渐变色', 'HLA', '钢化膜', 'WL123456', '电子产品', 'newlife', 10],
  ['HLA-2', '钢化膜透明高透', 'HLA', '钢化膜', 'WL123457', '电子产品', 'newlife', 10],
  ['HLA-3', '手机壳硅胶软壳', 'HLA', '手机保护壳', 'WL123458', '电子产品', 'newlife', 20],
  ['HLA-4', '手机壳透明硬壳', 'HLA', '手机保护壳', 'WL123459', '电子产品', 'newlife', 20],
  ['EAR-1', '无线蓝牙耳机 Pro', 'EAR', '蓝牙耳机', 'WL200001', '耳机音频', 'SoundMax', 30],
  ['EAR-2', '头戴式降噪耳机', 'EAR', '蓝牙耳机', 'WL200002', '耳机音频', 'SoundMax', 12],
  ['FAN-1', '便携迷你风扇', 'FAN', '小风扇', 'WL300001', '家用电器', 'CoolBreeze', 24],
  ['PET-1', '宠物自动喂食器', 'PET', '宠物喂食器', 'WL400001', '宠物喂养', 'PetCare', 6],
  ['YOG-1', '折叠瑜伽垫', 'YOG', '瑜伽垫', 'WL500001', '健身器材', 'FitLife', 8],
  ['MIR-1', 'LED 化妆镜', 'MIR', '化妆镜', 'WL600001', '美容仪器', 'GlowUp', 12],
]

/** 根据种子序号生成关联采购订单号（采购中状态才有值） */
function buildRelatedPo(i: number, status: PurchaseRequisitionStatus): string | undefined {
  if (status !== '采购中' && status !== '已完成') return undefined
  if (i % 4 === 0) return `PO251224000${(i % 9) + 1}`
  return undefined
}

/** 生成商品行（同一单据包含 1-3 条商品） */
function buildRequisitionItems(
  i: number,
  status: PurchaseRequisitionStatus,
): PurchaseRequisitionItem[] {
  const count = (i % 3) + 1
  const items: PurchaseRequisitionItem[] = []
  for (let k = 0; k < count; k++) {
    const seed = requisitionSkuSeeds[(i + k) % requisitionSkuSeeds.length]
    const baseQty = 200 + ((i + k) % 5) * 200
    const applyQty = baseQty
    // 已采购量：采购中按 50%、已完成按 100%、其他为 0
    let purchasedQty = 0
    if (status === '采购中') purchasedQty = Math.round(baseQty * 0.5)
    else if (status === '已完成') purchasedQty = baseQty
    const boxQty = seed[7]
    const boxCount = Math.max(1, Math.round(applyQty / boxQty))
    const relatedPo = buildRelatedPo(i + k, status)
    items.push({
      id: i * 100 + k + 1,
      sku: seed[0],
      skuName: seed[1],
      spu: seed[2],
      spuName: seed[3],
      materialCode: seed[4] + ((i + k) % 9),
      category: seed[5],
      brand: seed[6],
      applyQty,
      purchasedQty,
      boxQty,
      boxCount,
      expectedDeliveryDate: `2026-01-${String(((i + k) % 28) + 1).padStart(2, '0')}`,
      buyer: buyerNames[(i + k) % buyerNames.length],
      productRemark: (i + k) % 4 === 0 ? '这是一个备注' : '',
      relatedPo,
      tagInfo: (i + k) % 3 === 0 ? '采购商品详细清单' : '',
    })
  }
  return items
}

/** 单据附件（部分单据含附件，模拟示例） */
function buildRequisitionAttachments(i: number): PurchaseRequisitionAttachment[] {
  if (i % 3 !== 0) return []
  return [
    {
      name: '采购商品详细清单',
      size: '128 KB',
      uploadedAt: '2025-11-25 10:54:41',
      operator: '艾丰贤',
    },
    {
      name: '名称比较长的附件超过长度省略一些',
      size: '256 KB',
      uploadedAt: '2025-11-25 10:55:12',
      operator: '艾丰贤',
    },
  ]
}

/** 操作日志：按状态生成完整的状态流转 */
function buildRequisitionLogs(billNo: string, status: PurchaseRequisitionStatus): PurchaseRequisitionLog[] {
  const logs: PurchaseRequisitionLog[] = [
    {
      operatedAt: '2020-10-10 23:29:00',
      terminal: '业务系统',
      operator: '王芳',
      action: '创建',
      detail: `补货需求单号【${billNo}】创建`,
    },
  ]
  if (status === '草稿' || status === '已退回') {
    if (status === '已退回') {
      logs.push({
        operatedAt: '2020-10-11 09:30:00',
        terminal: '业务系统',
        operator: '王芳',
        action: '提交',
        detail: `补货需求单号【${billNo}】提交, 单据状态为【待审批】`,
      })
      logs.push({
        operatedAt: '2020-10-12 14:12:12',
        terminal: '业务系统',
        operator: '审批人',
        action: '退回',
        detail: `补货需求单号【${billNo}】审批退回, 单据状态为【已退回】`,
      })
    }
    return logs
  }
  logs.push({
    operatedAt: '2020-10-11 09:30:00',
    terminal: '业务系统',
    operator: '王芳',
    action: '提交',
    detail: `补货需求单号【${billNo}】提交, 单据状态为【待审批】`,
  })
  if (status === '待审批') return logs
  logs.push({
    operatedAt: '2020-10-12 14:12:12',
    terminal: '业务系统',
    operator: '审批人',
    action: '审批通过',
    detail: `补货需求单号【${billNo}】审批通过, 单据状态为【待采购】`,
  })
  if (status === '待采购') return logs
  logs.push({
    operatedAt: '2020-10-13 10:12:12',
    terminal: '业务系统',
    operator: '采购人员',
    action: '生成采购订单',
    detail: `补货需求单号【${billNo}】生成采购订单, 单据状态为【采购中】`,
  })
  if (status === '采购中') return logs
  logs.push({
    operatedAt: '2020-10-25 18:00:00',
    terminal: '业务系统',
    operator: '采购人员',
    action: '完成采购',
    detail: `补货需求单号【${billNo}】完成采购, 单据状态为【已完成】`,
  })
  if (status === '已完成') return logs
  // 已作废
  logs.push({
    operatedAt: '2020-10-30 12:00:00',
    terminal: '业务系统',
    operator: '系统管理员',
    action: '作废',
    detail: `补货需求单号【${billNo}】作废`,
  })
  return logs
}

export const purchaseRequisitions: PurchaseRequisition[] = requisitionStatuses.map((docStatus, i) => {
  const docOwner = docOwners[i % docOwners.length]
  const buyer = buyerNames[i % buyerNames.length]
  const applyReason = applyReasons[i % applyReasons.length]
  const billNo = `PP${String(251125000 + i + 3).padStart(9, '0')}`
  const items = buildRequisitionItems(i, docStatus)
  const remark = i % 5 === 0 ? '这是备注' : ''
  return {
    id: i + 1,
    billNo,
    docStatus,
    applyReason,
    docOwner,
    buyer,
    remark,
    attachments: buildRequisitionAttachments(i),
    items,
    logs: buildRequisitionLogs(billNo, docStatus),
    status: 'enabled',
    createdBy: docOwner,
    createdAt: dateOf(i + 1),
    updatedAt: updateOf(i + 1),
    updatedBy: updaterOf(i + 1),
  }
})

// ---------------- 物流对账 ----------------
const logisticsReconcileStatuses: LogisticsReconcileStatus[] = [
  '待对账',
  '待对账',
  '待上传发票',
  '待上传发票',
  '待财务复核',
  '待财务复核',
  '已完成',
  '已完成',
  '待对账',
  '待上传发票',
  '待财务复核',
  '已完成',
]

function buildLogisticsFeeLines(i: number) {
  const channel = '【海派】美国海运包税UPS派送'
  return [
    {
      shipDate: '2024-03-26',
      outboundNo: `CK2024052${String(i + 1).padStart(4, '0')}`,
      shipmentCode: `FBA191KVR6${String(6 + i).slice(-1)}Q`,
      trackingNo: `SE250927${String(44 + i).padStart(2, '0')}`,
      customsNo: `BG2024052${String(i + 1).padStart(4, '0')}`,
      channel,
      plan: channel,
      origin: '深圳',
      destination: '美国',
      sku: `HLA-${i + 1}`,
      skuName: '钢化膜渐变色',
      spu: 'HLA',
      spuName: '钢化膜',
      qty: 1000,
      boxCount: 10,
      billingMethod: '计费重',
      actualWeight: 4.0,
    },
    {
      shipDate: '2024-03-26',
      outboundNo: `CK2024052${String(i + 2).padStart(4, '0')}`,
      shipmentCode: `FBA191KVR6${String(7 + i).slice(-1)}Q`,
      trackingNo: `SE250927${String(45 + i).padStart(2, '0')}`,
      customsNo: `BG2024052${String(i + 2).padStart(4, '0')}`,
      channel,
      plan: channel,
      origin: '深圳',
      destination: '美国',
      sku: `HLA-${i + 1}`,
      skuName: '钢化膜渐变色',
      spu: 'HLA',
      spuName: '钢化膜',
      qty: 1000,
      boxCount: 10,
      billingMethod: '计费重',
      actualWeight: 4.0,
    },
  ]
}

function buildLogisticsInvoices(
  i: number,
  entity: string,
  provider: string,
  freight: number,
  customsFee: number,
) {
  if (i % 4 === 0) return []
  const invoiceNo = `No.1234${String(1 + i).padStart(4, '0')}`
  const freightExcl = Number((freight / 1.06).toFixed(2))
  const freightTax = Number((freight - freightExcl).toFixed(2))
  const customsExcl = Number((customsFee / 1.06).toFixed(2))
  const customsTax = Number((customsFee - customsExcl).toFixed(2))
  return [
    {
      invoiceNo,
      buyerEntity: entity,
      sellerEntity: `${provider}抬头1`,
      itemName: '运输服务',
      unitPrice: freightExcl,
      qty: 1,
      amountExclTax: freightExcl,
      taxRate: 6,
      taxAmount: freightTax,
      amountInclTax: freight,
    },
    {
      invoiceNo,
      buyerEntity: entity,
      sellerEntity: `${provider}抬头1`,
      itemName: '报关费',
      unitPrice: customsExcl,
      qty: 1,
      amountExclTax: customsExcl,
      taxRate: 6,
      taxAmount: customsTax,
      amountInclTax: customsFee,
    },
  ]
}

function buildLogisticsAttachments(i: number) {
  return [
    {
      type: '物流运单',
      name: `物流运单${i + 1}`,
      uploadedAt: '2024-02-02 12:12:12',
      terminal: '物流协同端',
      operator: '联系人1',
    },
    {
      type: '报关单',
      name: `报关单${i + 1}`,
      uploadedAt: '2024-02-02 12:12:12',
      terminal: '物流协同端',
      operator: '联系人2',
    },
  ]
}

function buildLogisticsLogs(billNo: string, status: LogisticsReconcileStatus) {
  const logs = [
    {
      operatedAt: '2024-02-03 12:12:12',
      terminal: '物流协同端',
      operator: '联系人1',
      action: '提交对账',
      detail: `对账单号【${billNo}】提交对账, 单据状态为【待对账】`,
    },
  ]
  if (status === '待对账') return logs
  logs.push({
    operatedAt: '2024-02-03 14:12:12',
    terminal: '业务系统',
    operator: '物流人员',
    action: '确认对账',
    detail: `对账单号【${billNo}】确认对账, 单据状态为【待上传发票】`,
  })
  if (status === '待上传发票') return logs
  logs.push({
    operatedAt: '2024-02-04 10:12:12',
    terminal: '物流协同端',
    operator: '联系人1',
    action: '上传发票',
    detail: `对账单号【${billNo}】上传发票, 单据状态为【待财务复核】`,
  })
  if (status === '待财务复核') return logs
  logs.push({
    operatedAt: '2024-02-05 16:12:12',
    terminal: '业务系统',
    operator: '财务人员',
    action: '核销完成',
    detail: `对账单号【${billNo}】核销完成, 单据状态为【已完成】`,
  })
  return logs
}

export const logisticsReconciles: LogisticsReconcile[] = logisticsReconcileStatuses.map((docStatus, i) => {
  const entity = companies[i % Math.min(companies.length, 5)].fullName
  const provider = logisticsList[i % Math.min(logisticsList.length, 8)].shortName
  const freight = Number((2003.77 + i * 120.5).toFixed(2))
  const tax = Number((330.19 + i * 15.3).toFixed(2))
  const customsFee = Number((330.19 + i * 8.2).toFixed(2))
  const surcharge = i % 3 === 0 ? Number((50 + i * 5).toFixed(2)) : 0
  const discount = i % 5 === 0 ? Number((20 + i * 2).toFixed(2)) : 0
  const totalAmount = Number((freight + tax + customsFee + surcharge - discount).toFixed(2))
  const billNo = `TDZ2024052${String(i + 1).padStart(4, '0')}`
  const invoices = buildLogisticsInvoices(i, entity, provider, freight, customsFee)
  const periodMonth = String(((3 + i) % 12) + 1).padStart(2, '0')
  const lg = logisticsList[i % logisticsList.length]
  return {
    id: i + 1,
    billNo,
    period: `2024-${periodMonth}`,
    docStatus,
    purchaseEntity: entity,
    customsEntity: i % 2 === 0 ? '报关公司A' : '报关公司B',
    logisticsProvider: `${provider}物流商`,
    settlement: i % 2 === 0 ? '月结 60天' : '月结 30天',
    freight,
    tax,
    customsFee,
    surcharge,
    discount,
    totalAmount,
    invoiceNo: invoices[0]?.invoiceNo ?? '',
    exchangeRate: 7.1,
    contact: lg.contact || '李云',
    phone: lg.phone || '13112341234',
    logisticsOwner: lg.owner || '物流员1',
    remark: i % 3 === 0 ? '这是一条备注' : '',
    fees: buildLogisticsFeeLines(i),
    invoices,
    attachments: buildLogisticsAttachments(i),
    logs: buildLogisticsLogs(billNo, docStatus),
    status: 'enabled',
    createdAt: dateOf(i + 2),
    updatedAt: updateOf(i + 2),
    updatedBy: updaterOf(i + 2),
  }
})

/* ===================== 采购成本看板（mock 数据生成） ===================== */

/** 截图里的供应商简称（红标签出现的几个） */
const costSupplierShortNames = [
  '兴源电子', '联邦制造', '鸿大五金', '海宁供应', '华声电子', '精铸模具',
  '优品包装', '锐光光电', '顺发五金', '良匠家居', '海纳塑业', '诚芯半导体',
] as const

/** 简易种子随机数：保证同一 (sku, supplier, dateKey) 复现同一价格 */
function seedRandom(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 0xffffffff
  }
}

/** 周期对应的横坐标 label 数量（趋势图点数） */
const TREND_POINT_COUNT: Record<string, number> = {
  day: 30,
  week: 12,
  month: 12,
  quarter: 8,
  year: 6,
}

/** 用一个价格基准 + 微小扰动生成一系列点（保留 1 位精度） */
function buildTrendPoints(base: number, count: number, seed: number, jitter = 0.06): { label: string; value: number }[] {
  const rnd = seedRandom(seed)
  const out: { label: string; value: number }[] = []
  let v = base * (1 - jitter * 0.4)
  const now = new Date('2026-05-15T00:00:00')
  for (let i = count - 1; i >= 0; i--) {
    // 随机游走
    const drift = (rnd() - 0.45) * base * jitter
    v = Math.max(base * 0.75, Math.min(base * 1.25, v + drift))
    const d = new Date(now.getTime() - i * 24 * 3600 * 1000)
    const label = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    out.push({ label, value: Math.round(v * 100) / 100 })
  }
  return out
}

function supplierRowFor(sku: string, supplierIdx: number, base: number) {
  const rnd = seedRandom((sku.charCodeAt(0) || 0) * 31 + supplierIdx * 7 + 1)
  const name = costSupplierShortNames[supplierIdx % costSupplierShortNames.length]
  // 在基准价上下浮动 ±15%
  const ratio = 0.85 + rnd() * 0.3
  const price = Math.round(base * ratio * 100) / 100
  // 环比 ±0.2 ~ ±1.5
  const changeSign = rnd() > 0.5 ? 1 : -1
  const change = Math.round((changeSign * (0.2 + rnd() * 1.3)) * 100) / 100
  const changePct = Math.round((change / price) * 10000) / 10000
  // 日期 2026-04-15 ~ 2026-05-15 区间
  const dayOffset = Math.floor(rnd() * 30)
  const d = new Date('2026-05-15T00:00:00')
  d.setDate(d.getDate() - dayOffset)
  const orderDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return { supplierName: name, price, change, changePct, orderDate }
}

/** 每个 SKU 选 3~4 个供应商 + 1 条趋势线 */
function buildDashboardRowsForSku(sku: string, name: string, base: number, buyer: string, category: string, brand: string, seed: number) {
  const rnd = seedRandom(seed)
  const supplierCount = 3 + Math.floor(rnd() * 2) // 3 或 4
  const supplierPick = new Set<number>()
  while (supplierPick.size < supplierCount) {
    supplierPick.add(Math.floor(rnd() * costSupplierShortNames.length))
  }
  const latest = [...supplierPick].map((idx, k) => supplierRowFor(sku, idx, base))
  const trend = buildTrendPoints(base, TREND_POINT_COUNT.month, seed * 7 + 1)
  return {
    id: sku,
    colorKey: sku,
    dimension: 'sku' as const,
    code: sku,
    name,
    buyer,
    category,
    brand,
    latest,
    trend,
  }
}

/** 平台亚马逊格式的样例 SKU（截图里 MK-CASE-001 / B0FDxxx 这种跨境风格） */
const dashboardSkuSeeds: ReadonlyArray<readonly [string, string, string, string, string, number]> = [
  // [SKU编码, 名称, 采购负责人, 分类, 品牌, 基准价]
  ['MK-CASE-001', '硅胶防摔手机壳（透明）', '陈青梅', '手机配件', 'CasePro', 23.89],
  ['MK-CASE-002', '硅胶防摔手机壳（黑色）', '陈青梅', '手机配件', 'CasePro', 22.66],
  ['MK-FILM-001', '高清钢化玻璃膜 9H', '陈青梅', '手机配件', 'CasePro', 23.53],
  ['MK-FILM-002', '高清钢化玻璃膜 防窥', '陈青梅', '手机配件', 'CasePro', 26.01],
  ['MK-STAND-001', '桌面可折叠手机支架', '陈青梅', '手机配件', 'CasePro', 22.98],
  ['B0FD8TU31W', '便携蓝牙音箱 IPX7', '陈青梅', '耳机音频', 'SoundMax', 26.47],
  ['B0FD9VW42X', '无线运动蓝牙耳机', '陈青梅', '耳机音频', 'SoundMax', 12.21],
  ['B0FDA0XY53Z', '真无线降噪耳机 Pro', '陈青梅', '耳机音频', 'SoundMax', 19.47],
  ['MK-CHG-101', 'GaN 65W 氮化镓快充', '周凯', '充电配件', 'SoundMax', 18.6],
  ['MK-CHG-102', '磁吸无线充电宝 10000mAh', '周凯', '充电配件', 'SoundMax', 32.1],
  ['MK-CAM-001', '手机外接微距镜头', '何俊', '手机配件', 'DriveMate', 9.85],
  ['MK-CAR-205', '车载磁吸手机支架', '何俊', '车载电子', 'DriveMate', 15.4],
  ['MK-CAR-206', '车载 15W 无线充', '何俊', '车载电子', 'DriveMate', 24.7],
  ['MK-CAR-207', '车载吸尘器 120W', '何俊', '车载电子', 'DriveMate', 41.2],
  ['MK-HOM-301', '香薰加湿器 500ml', '李云', '家用电器', 'CoolBreeze', 28.3],
  ['MK-HOM-302', '桌面静音小风扇', '李云', '家用电器', 'CoolBreeze', 17.6],
  ['MK-HOM-303', '迷你便携榨汁机', '李云', '家用电器', 'CoolBreeze', 21.4],
  ['MK-LGT-401', 'LED 化妆镜 三色光', '李云', '美容仪器', 'GlowUp', 19.9],
  ['MK-LGT-402', '便携挂烫机 1000W', '李云', '美容仪器', 'GlowUp', 34.8],
  ['MK-FIT-501', '瑜伽垫 8mm 加厚', '陈青梅', '健身器材', 'FitLife', 12.4],
  ['MK-FIT-502', '哑铃 5kg 可调节一对', '陈青梅', '健身器材', 'FitLife', 56.7],
  ['MK-FIT-503', '弹力带 5 件套', '陈青梅', '健身器材', 'FitLife', 6.8],
  ['MK-OUT-601', '露营 LED 灯 USB', '周凯', '露营装备', 'FitLife', 13.5],
  ['MK-OUT-602', '户外折叠椅 便携', '周凯', '露营装备', 'FitLife', 38.2],
  ['MK-OUT-603', '保温壶 1L 不锈钢', '周凯', '露营装备', 'ThermoKing', 22.5],
  ['MK-KIT-701', '厨房电子秤 5kg', '何俊', '厨房用品', 'CoolBreeze', 11.2],
  ['MK-KIT-702', '304 不锈钢保温杯 500ml', '何俊', '厨房用品', 'ThermoKing', 14.8],
  ['MK-PET-801', '宠物自动喂食器 4L', '何俊', '宠物喂养', 'PetCare', 49.6],
  ['MK-PET-802', '宠物梳毛器 自清洁', '何俊', '宠物清洁', 'PetCare', 7.6],
  ['MK-BBY-901', '婴儿硅胶餐盘 吸盘', '李云', '喂养用品', 'KidJoy', 8.4],
  ['MK-BBY-902', '儿童益智积木 120 件', '李云', '益智玩具', 'KidJoy', 16.9],
  ['MK-OFF-A01', '桌面收纳盒 三件套', '李云', '收纳整理', 'ThermoKing', 19.5],
  ['MK-OFF-A02', '人体工学腰靠 记忆棉', '李云', '家居生活', 'HomeEase', 28.9],
  ['MK-WTC-B01', '智能体脂秤 蓝牙', '周凯', '智能设备', 'SoundMax', 33.4],
  ['MK-WTC-B02', '智能视频门铃 1080P', '周凯', '智能设备', 'SoundMax', 56.8],
  ['MK-WTC-B03', '智能插座 WiFi 远程', '周凯', '智能设备', 'SoundMax', 11.9],
  ['MK-MAS-C01', '筋膜按摩枪 4 档', '陈青梅', '健身器材', 'FitLife', 47.2],
  ['MK-MAS-C02', '电动剃须刀 Type-C', '陈青梅', '个人护理', 'GlowUp', 23.4],
  ['MK-MAS-C03', '吹风机 负离子 1800W', '陈青梅', '个人护理', 'GlowUp', 31.6],
  ['MK-CLO-D01', '旅行收纳袋 6 件套', '何俊', '收纳整理', 'ThermoKing', 17.4],
  ['MK-CLO-D02', '压缩收纳袋 真空 5 件', '何俊', '收纳整理', 'ThermoKing', 13.2],
  ['MK-CLO-D03', '旅行分装瓶套装', '何俊', '收纳整理', 'ThermoKing', 6.4],
  ['MK-AUT-E01', '车载香薰加湿器', '李云', '车载电子', 'DriveMate', 18.5],
  ['MK-AUT-E02', '车载手机支架 出风口', '李云', '车载电子', 'DriveMate', 9.4],
  ['MK-AUT-E03', '车载应急充电宝', '李云', '车载电子', 'DriveMate', 24.9],
  ['MK-OFF-F01', 'A4 文件夹 5 件套', '周凯', '家居生活', 'HomeEase', 8.9],
  ['MK-OFF-F02', '桌面理线器 硅胶', '周凯', '家居生活', 'HomeEase', 5.4],
  ['MK-SPT-G01', '跳绳 计数轴承', '陈青梅', '健身器材', 'FitLife', 7.8],
  ['MK-SPT-G02', '俯卧撑支架 一对', '陈青梅', '健身器材', 'FitLife', 9.6],
  ['MK-SPT-G03', '健腹轮 双轮静音', '陈青梅', '健身器材', 'FitLife', 12.7],
  ['MK-HOM-H01', '香薰蜡烛 大豆蜡', '李云', '家居生活', 'GlowUp', 14.6],
  ['MK-HOM-H02', '桌面小台灯 USB', '李云', '家用电器', 'CoolBreeze', 11.3],
  ['MK-HOM-H03', '空气净化器 桌面', '李云', '家用电器', 'CoolBreeze', 68.4],
  ['MK-KID-J01', '儿童学习桌灯', '何俊', '益智玩具', 'KidJoy', 22.7],
  ['MK-KID-J02', '儿童水杯 316 不锈钢', '何俊', '喂养用品', 'KidJoy', 13.5],
  ['MK-KID-J03', '儿童书包 护脊 1-3 年级', '何俊', '益智玩具', 'KidJoy', 31.8],
  ['MK-AUT-K01', '车载应急工具包', '周凯', '车内饰品', 'DriveMate', 35.2],
  ['MK-AUT-K02', '车载脚垫 TPE 环保', '周凯', '车内饰品', 'DriveMate', 42.6],
  ['MK-AUT-K03', '车载挂件 香薰', '周凯', '车内饰品', 'DriveMate', 5.6],
  ['MK-HOM-L01', '电热水壶 1.5L 304', '陈青梅', '厨房用品', 'CoolBreeze', 19.7],
  ['MK-HOM-L02', '电饭煲 3L 不粘', '陈青梅', '厨房用品', 'CoolBreeze', 47.5],
  ['MK-HOM-L03', '电磁炉 2200W', '陈青梅', '厨房用品', 'CoolBreeze', 39.2],
  ['MK-OUT-M01', '登山杖 碳纤维', '李云', '露营装备', 'FitLife', 33.8],
  ['MK-OUT-M02', '户外水壶 750ml', '李云', '露营装备', 'ThermoKing', 16.4],
  ['MK-OUT-M03', '便携野餐垫 防水', '李云', '露营装备', 'FitLife', 18.9],
  ['MK-WTC-N01', '智能手环 心率', '何俊', '智能设备', 'SoundMax', 21.6],
  ['MK-WTC-N02', '智能体重秤 体脂', '何俊', '智能设备', 'SoundMax', 26.4],
  ['MK-WTC-N03', '智能灯泡 WiFi RGB', '何俊', '智能设备', 'SoundMax', 8.5],
  ['MK-HOM-P01', '室内拖鞋 棉质', '周凯', '家居生活', 'HomeEase', 6.7],
  ['MK-HOM-P02', '毛巾 纯棉 三件套', '周凯', '家居生活', 'HomeEase', 12.3],
  ['MK-HOM-P03', '床上四件套 纯棉', '周凯', '家居生活', 'HomeEase', 38.7],
  ['MK-CLO-Q01', '女士运动内衣', '陈青梅', '收纳整理', 'FitLife', 14.9],
  ['MK-CLO-Q02', '运动速干 T 恤', '陈青梅', '收纳整理', 'FitLife', 16.8],
  ['MK-CLO-Q03', '运动腰包 跑步', '陈青梅', '收纳整理', 'FitLife', 9.2],
  ['MK-AUT-R01', '儿童安全座椅 9 月-12 岁', '李云', '车内饰品', 'DriveMate', 89.5],
  ['MK-AUT-R02', '车载头枕 记忆棉', '李云', '车内饰品', 'DriveMate', 17.4],
  ['MK-AUT-R03', '车载充电器 双口', '李云', '车内饰品', 'DriveMate', 8.6],
]

/** 看板主数据集：每个 SKU 一行（含最新成本 + 趋势点） */
export const purchaseCostDashboardRows = dashboardSkuSeeds.map(([sku, name, buyer, category, brand, base], i) =>
  buildDashboardRowsForSku(sku, name, base, buyer, category, brand, i + 17),
)

