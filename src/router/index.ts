import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import { isLoggedIn } from '@/utils/auth'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/auth/LoginView.vue'),
    meta: { public: true, title: '登录' },
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/auth/RegisterView.vue'),
    meta: { public: true, title: '注册' },
  },
  {
    path: '/',
    component: () => import('@/layout/MainLayout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/DashboardView.vue'),
        meta: { title: '数据看板' },
      },
      // 计划一级菜单
      {
        path: 'plan/purchase-requisition',
        name: 'PurchaseRequisitionList',
        component: () => import('@/views/plan/PurchaseRequisitionView.vue'),
        meta: { title: '采购需求单' },
      },
      {
        path: 'plan/purchase-requisition/new',
        name: 'PurchaseRequisitionNew',
        component: () => import('@/views/plan/PurchaseRequisitionFormView.vue'),
        meta: { title: '添加补货需求单' },
      },
      {
        path: 'plan/purchase-requisition/:id/edit',
        name: 'PurchaseRequisitionEdit',
        component: () => import('@/views/plan/PurchaseRequisitionFormView.vue'),
        meta: { title: '编辑补货需求单' },
      },
      {
        path: 'plan/purchase-requisition/:id',
        name: 'PurchaseRequisitionDetail',
        component: () => import('@/views/plan/PurchaseRequisitionDetailView.vue'),
        meta: { title: '补货需求单详情' },
      },
      // 通用详情页（新页签打开）
      {
        path: 'detail/:module/:id',
        name: 'Detail',
        component: () => import('@/views/DetailView.vue'),
        meta: { title: '详情' },
      },
      // 角色 / 字典详情页（新页签打开）
      {
        path: 'role-detail/:id',
        name: 'RoleDetail',
        component: () => import('@/views/system/RoleDetailView.vue'),
        meta: { title: '角色详情' },
      },
      {
        path: 'dict-detail/:id',
        name: 'DictDetail',
        component: () => import('@/views/system/DictDetailView.vue'),
        meta: { title: '字典详情' },
      },
      // 产品管理
      {
        path: 'product/list',
        name: 'ProductList',
        component: () => import('@/views/product/ProductView.vue'),
        meta: { title: '产品资料' },
      },
      {
        path: 'product/spu',
        name: 'SpuList',
        component: () => import('@/views/product/SpuView.vue'),
        meta: { title: 'SPU 管理' },
      },
      {
        path: 'product/brand',
        name: 'BrandList',
        component: () => import('@/views/product/BrandView.vue'),
        meta: { title: '品牌管理' },
      },
      {
        path: 'product/attribute',
        name: 'AttributeList',
        component: () => import('@/views/product/AttributeView.vue'),
        meta: { title: '属性管理' },
      },
      {
        path: 'product/category',
        name: 'CategoryList',
        component: () => import('@/views/product/CategoryView.vue'),
        meta: { title: '分类管理' },
      },
      // 销售管理
      {
        path: 'sales/goods',
        name: 'GoodsList',
        component: () => import('@/views/sales/GoodsView.vue'),
        meta: { title: '商品管理' },
      },
      // 库存管理
      {
        path: 'inventory/warehouse',
        name: 'WarehouseList',
        component: () => import('@/views/inventory/WarehouseView.vue'),
        meta: { title: '仓库资料' },
      },
      // 物流管理
      {
        path: 'logistics/provider',
        name: 'LogisticsList',
        component: () => import('@/views/logistics/LogisticsView.vue'),
        meta: { title: '物流商资料' },
      },
      {
        path: 'logistics/channel',
        name: 'LogisticsChannelList',
        component: () => import('@/views/logistics/LogisticsChannelView.vue'),
        meta: { title: '物流渠道' },
      },
      {
        path: 'logistics/plan',
        name: 'LogisticsPlanList',
        component: () => import('@/views/logistics/LogisticsPlanView.vue'),
        meta: { title: '物流方案' },
      },
      {
        path: 'logistics/reconcile',
        name: 'LogisticsReconcileList',
        component: () => import('@/views/logistics/LogisticsReconcileView.vue'),
        meta: { title: '物流对账' },
      },
      {
        path: 'logistics/reconcile/:id',
        name: 'LogisticsReconcileDetail',
        component: () => import('@/views/logistics/LogisticsReconcileDetailView.vue'),
        meta: { title: '物流对账详情' },
      },
      // 财务管理
      {
        path: 'finance/company',
        name: 'CompanyList',
        component: () => import('@/views/finance/CompanyView.vue'),
        meta: { title: '公司主体' },
      },
      {
        path: 'finance/bank',
        name: 'BankAccountList',
        component: () => import('@/views/finance/BankAccountView.vue'),
        meta: { title: '银行信息' },
      },
      {
        path: 'finance/bank-flow',
        name: 'BankFlowList',
        component: () => import('@/views/finance/BankFlowView.vue'),
        meta: { title: '银行流水' },
      },
      {
        path: 'finance/exchange-rate',
        name: 'ExchangeRateList',
        component: () => import('@/views/finance/ExchangeRateView.vue'),
        meta: { title: '汇率维护' },
      },
      // 采购
      {
        path: 'purchase/supplier',
        name: 'SupplierList',
        component: () => import('@/views/purchase/SupplierView.vue'),
        meta: { title: '供应商资料' },
      },
      {
        path: 'purchase/cost-dashboard',
        name: 'PurchaseCostDashboard',
        component: () => import('@/views/purchase/PurchaseCostDashboardView.vue'),
        meta: { title: '采购成本看板' },
      },
      {
        path: 'purchase/reconcile',
        name: 'PurchaseReconcileList',
        component: () => import('@/views/purchase/PurchaseReconcileView.vue'),
        meta: { title: '采购对账' },
      },
      {
        path: 'purchase/reconcile/:id',
        name: 'PurchaseReconcileDetail',
        component: () => import('@/views/purchase/PurchaseReconcileDetailView.vue'),
        meta: { title: '采购对账详情' },
      },
      // 基础配置
      {
        path: 'system/user',
        name: 'UserList',
        component: () => import('@/views/system/UserView.vue'),
        meta: { title: '用户管理' },
      },
      {
        path: 'system/org',
        name: 'OrgManagement',
        component: () => import('@/views/system/OrgManagementView.vue'),
        meta: { title: '组织管理' },
      },
      {
        path: 'system/department',
        name: 'DepartmentList',
        component: () => import('@/views/system/DepartmentView.vue'),
        meta: { title: '部门管理' },
      },
      {
        path: 'system/role',
        name: 'RoleList',
        component: () => import('@/views/system/RoleView.vue'),
        meta: { title: '角色管理' },
      },
      {
        path: 'system/data-permission',
        name: 'DataPermissionList',
        component: () => import('@/views/system/DataPermissionView.vue'),
        meta: { title: '数据权限' },
      },
      {
        path: 'system/shop',
        name: 'ShopList',
        component: () => import('@/views/system/ShopView.vue'),
        meta: { title: '店铺管理' },
      },
      {
        path: 'system/dict',
        name: 'DictList',
        component: () => import('@/views/system/DictView.vue'),
        meta: { title: '字典管理' },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach((to) => {
  document.title = to.meta.title ? `${to.meta.title as string} - 麦可可跨境 ERP` : '麦可可跨境 ERP'
  if (!to.meta.public && !isLoggedIn()) {
    return { path: '/login', query: { redirect: to.fullPath } }
  }
  if (to.path === '/login' && isLoggedIn()) {
    return { path: '/dashboard' }
  }
  return true
})

export default router
