export interface MenuItem {
  title: string
  path?: string
  icon?: string
  children?: MenuItem[]
}

export const menus: MenuItem[] = [
  {
    title: '数据看板',
    path: '/dashboard',
    icon: 'Odometer',
  },
  {
    title: '计划',
    icon: 'Calendar',
    children: [{ title: '采购需求单', path: '/plan/purchase-requisition' }],
  },
  {
    title: '产品管理',
    icon: 'Goods',
    children: [
      { title: '产品资料', path: '/product/list' },
      { title: 'SPU 管理', path: '/product/spu' },
      { title: '品牌管理', path: '/product/brand' },
      { title: '属性管理', path: '/product/attribute' },
      { title: '分类管理', path: '/product/category' },
    ],
  },
  {
    title: '销售管理',
    icon: 'Sell',
    children: [{ title: '商品管理', path: '/sales/goods' }],
  },
  {
    title: '采购管理',
    icon: 'ShoppingCart',
    children: [
      { title: '供应商资料', path: '/purchase/supplier' },
      { title: '采购成本看板', path: '/purchase/cost-dashboard' },
      { title: '采购对账', path: '/purchase/reconcile' },
    ],
  },
  {
    title: '库存管理',
    icon: 'Box',
    children: [{ title: '仓库资料', path: '/inventory/warehouse' }],
  },
  {
    title: '物流管理',
    icon: 'Van',
    children: [
      { title: '物流商资料', path: '/logistics/provider' },
      { title: '物流渠道', path: '/logistics/channel' },
      { title: '物流方案', path: '/logistics/plan' },
      { title: '物流对账', path: '/logistics/reconcile' },
    ],
  },
  {
    title: '财务管理',
    icon: 'Money',
    children: [
      { title: '公司主体', path: '/finance/company' },
      { title: '银行信息', path: '/finance/bank' },
      { title: '银行流水', path: '/finance/bank-flow' },
      { title: '汇率维护', path: '/finance/exchange-rate' },
    ],
  },
  {
    title: '基础配置',
    icon: 'Setting',
    children: [
      { title: '用户管理', path: '/system/user' },
      { title: '部门管理', path: '/system/department' },
      { title: '角色管理', path: '/system/role' },
      { title: '数据权限', path: '/system/data-permission' },
      { title: '店铺管理', path: '/system/shop' },
      { title: '字典管理', path: '/system/dict' },
    ],
  },
]
