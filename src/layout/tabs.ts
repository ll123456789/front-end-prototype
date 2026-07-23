import { reactive } from 'vue'

export interface TabItem {
  path: string
  title: string
  closable: boolean
}

/** 已打开的页签（模块级单例，路由切换间保持） */
export const tabs = reactive<TabItem[]>([])

/** 确保页签存在；已存在时不覆盖标题（详情页会自行设置更精确的标题） */
export function ensureTab(path: string, title: string) {
  if (!tabs.find((t) => t.path === path)) {
    tabs.push({ path, title, closable: path !== '/dashboard' })
  }
}

export function setTabTitle(path: string, title: string) {
  const tab = tabs.find((t) => t.path === path)
  if (tab) tab.title = title
}

/** 关闭页签，返回相邻页签路径（供关闭当前页签后跳转） */
export function removeTab(path: string): string | undefined {
  const index = tabs.findIndex((t) => t.path === path)
  if (index === -1) return undefined
  tabs.splice(index, 1)
  return tabs[Math.min(index, tabs.length - 1)]?.path
}
