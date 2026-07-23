# 麦可可跨境 ERP 管理系统 · 前端原型

集团统一 ERP 管理平台一期：组织权限与核心基础资料模块。纯前端原型，使用 Mock 数据模拟接口，无需后端。

## 技术栈

Vue 3 + Vite 6 + TypeScript + Vue Router 4 + Tailwind CSS 3 + Element Plus

## 启动

```bash
npm install
npm run dev        # 开发调试 http://localhost:5173
npm run build      # 类型检查 + 生产构建
npm run typecheck  # 仅类型检查
```

## 默认登录账号

```text
账号：admin
密码：123456
```

未登录访问后台页面自动跳转 `/login`，登录成功后进入 `/dashboard`。

## 目录结构

```text
src/
├── main.ts               # 入口：Element Plus（中文语言包）+ 路由
├── App.vue
├── router/index.ts       # 完整路由 + 登录守卫
├── layout/
│   ├── MainLayout.vue    # 主框架：深蓝侧边菜单 / 顶部栏 / 内容区，支持菜单折叠
│   └── menus.ts          # 菜单配置
├── components/           # 通用组件
│   ├── PageHeader.vue    # 页面标题区
│   ├── SearchPanel.vue   # 筛选区（查询 / 重置）
│   ├── DataTable.vue     # 表格 + 分页 + 空状态
│   ├── FormDialog.vue    # 新增 / 编辑弹窗
│   ├── DetailDrawer.vue  # 详情抽屉（≥640px）
│   ├── StatusBadge.vue   # 状态标签
│   ├── ConfirmDialog.vue # 删除 / 审核确认
│   └── crud/
│       ├── CrudPage.vue  # 配置驱动的通用 CRUD 页面（列表/筛选/表单/详情/删除全流程）
│       └── types.ts      # 页面配置类型定义
├── mock/
│   ├── api.ts            # createCrudApi<T> 泛型工厂（筛选/分页/300ms 延迟）
│   ├── data.ts           # 各模块 15-25 条初始数据，集中管理
│   └── index.ts          # 各模块 API 实例
├── types/index.ts        # 全部实体类型
├── utils/
│   ├── auth.ts           # 登录态（localStorage）
│   └── format.ts         # formatCurrency / formatDateTime / formatNumber
├── styles/index.css      # Tailwind + Element 微调 + 通用样式类
└── views/                # 业务页面（多为 CrudPage 配置驱动，每个 100-200 行）
    ├── auth/             # 登录 / 注册
    ├── DashboardView.vue # 数据看板
    ├── product/          # 产品资料 / 品牌 / 属性 / 分类
    ├── sales/            # 商品管理
    ├── purchase/         # 供应商资料
    ├── inventory/        # 仓库资料
    ├── logistics/        # 物流商资料
    ├── finance/          # 公司主体
    └── system/           # 用户 / 部门 / 角色(+详情页) / 数据权限 / 店铺 / 字典(+详情页)
```

## 已实现功能

- **登录 / 注册 / 路由守卫**：未登录跳 `/login`，登录后跳 `/dashboard`
- **后台主框架**：深蓝侧边菜单（选中蓝色方块高亮）、面包屑、全屏、下载中心入口、用户下拉、菜单折叠
- **数据看板**：8 张指标卡 + 平台店铺分布 + 供应商等级 + 最近新增产品
- **14 个业务模块**均具备完整能力：关键词/分类/状态/日期范围筛选、分页、新增（插入列表首位）、编辑、详情、启用/禁用即时切换、删除二次确认（含业务影响文案）
- **角色管理**：详情新开 Tab 页展示；「分配权限」预留入口（弹窗提示）；删除提示关联用户失去权限
- **字典管理**：详情新开 Tab 页，字典分组卡片 + 字典项明细卡片 + 同组字典项列表
- **用户管理**：额外支持密码重置（确认弹窗）

## Mock 说明

- 所有接口返回前等待 300ms 模拟网络，loading 状态可见
- 数据保存在内存中，刷新页面后恢复初始数据
- `createCrudApi<T>` 支持：关键词模糊搜索（可配置字段）、分类/组织/角色/字典编码/平台/等级筛选、状态筛选、日期范围（dateField 可配置）、价格/库存数值区间、前端分页（默认每页 10 条）

## 后续可扩展方向

- 接入真实后端：`src/mock/index.ts` 中的 API 实例替换为 HTTP 实现即可（接口签名不变）
- 权限中心：角色-菜单-按钮级权限配置（已预留「分配权限」入口）
- 业务单据：采购单、调拨单、盘点单等（CrudApi 已预留 docStatus / setDocStatus 审核流转）
- 部门管理升级为树形展示 + 拖拽调整
- 导出 Excel、下载中心任务列表
- 产品图片上传与多规格 SKU 矩阵
