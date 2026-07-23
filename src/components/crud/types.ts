import type { TableColumn } from '@/components/DataTable.vue'

export interface OptionItem {
  label: string
  value: string | number
}

/** 筛选控件定义 */
export interface FilterDef {
  param: string
  label: string
  type: 'select' | 'daterange' | 'numberrange'
  options?: OptionItem[]
  width?: number
}

/** 表单字段定义 */
export interface FieldDef {
  prop: string
  label: string
  type?: 'input' | 'textarea' | 'number' | 'select' | 'date' | 'switch' | 'radio' | 'image' | 'file'
  options?: OptionItem[]
  required?: boolean
  placeholder?: string
  /** 占满两列 */
  full?: boolean
  min?: number
  max?: number
  /** number 类型小数精度 */
  precision?: number
  disabledOnEdit?: boolean
  /** number 类型：单位存储字段（如净重单位），配置后渲染「数字 + 单位下拉」 */
  unitProp?: string
  /** number 类型：可选单位列表 */
  unitOptions?: OptionItem[]
}

export interface FormGroup {
  title: string
  fields: FieldDef[]
}

/** 详情字段定义 */
export interface DetailItem {
  prop: string
  label: string
  format?: 'currency' | 'datetime' | 'date' | 'number' | 'status' | 'image'
  /** 关键数值大字号展示 */
  big?: boolean
  full?: boolean
  /** 组合展示：将多个字段值以 joinSeparator 连接（如 长×宽×高） */
  joinProps?: string[]
  joinSeparator?: string
  /** 单位后缀：固定文本或取行内字段值（unitProp） */
  suffix?: string
  unitProp?: string
}

export interface DetailGroup {
  title: string
  items: DetailItem[]
}

/** 列格式化：在 TableColumn 基础上支持内置格式 */
export interface CrudColumn extends TableColumn {
  format?: 'currency' | 'datetime' | 'date' | 'number' | 'status' | 'image'
}

export interface CrudPageConfig {
  title: string
  description: string
  /** 模块标识，用于详情页路由 /detail/:module/:id */
  moduleKey?: string
  /** 实体名称，用于弹窗标题与确认文案，如「产品」 */
  entityLabel: string
  /** 关键词字段下拉选项：label 显示名 / value 实体字段名；默认选中第一项 */
  keywordOptions?: OptionItem[]
  /** 关键词输入框前置字段名（未配置 keywordOptions 时显示的静态标签），默认「关键词」 */
  keywordLabel?: string
  keywordPlaceholder?: string
  filters?: FilterDef[]
  columns: CrudColumn[]
  formGroups: FormGroup[]
  detailGroups: DetailGroup[]
  dialogWidth?: number
  drawerSize?: number
  /** 新增记录的默认值 */
  createDefaults?: Record<string, unknown>
  /** 保存新增时自动生成的字段（如系统编码），仅当字段为空时生成 */
  generateOnCreate?: Record<string, () => unknown>
  /** 隐藏关键词搜索框（仅筛选项的页面） */
  hideKeyword?: boolean
  /** 隐藏新增按钮（平台同步类模块） */
  hideCreate?: boolean
  /** 隐藏编辑入口（列表行操作与详情页跳转编辑） */
  hideEdit?: boolean
  /** 隐藏删除入口（批量删除与行内删除） */
  hideDelete?: boolean
  /** 显式开启表格多选（优先级高于 hideDelete；用于需要批量操作但不需要删除的场景） */
  selectable?: boolean
  /** 隐藏启用/禁用切换 */
  hideStatusToggle?: boolean
  /** 隐藏详情入口 */
  hideDetail?: boolean
  /** 隐藏整列操作区（仅查看类列表） */
  hideOperations?: boolean
  /** 删除确认文案（默认通用文案） */
  deleteMessage?: string
  /** 详情跳转路由名称（配置后详情将新开 Tab 页而非抽屉） */
  detailRouteName?: string
  operationWidth?: number
  /** 自定义新增/编辑表单：CrudPage 不再渲染内置 FormDialog，改为触发 create/edit 事件 */
  customForm?: boolean
  /** 自定义详情：CrudPage 不再打开内置详情，改为触发 detail 事件 */
  customDetail?: boolean
}
