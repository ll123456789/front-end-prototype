import type { Department, User } from '@/types'

export interface DeptTreeNode extends Department {
  children?: DeptTreeNode[]
}

/** 构建部门树 */
export function buildDeptTree(depts: Department[]): DeptTreeNode[] {
  const map = new Map<number, DeptTreeNode>()
  depts.forEach((d) => map.set(d.id, { ...d, children: [] }))
  const roots: DeptTreeNode[] = []
  depts.forEach((d) => {
    const node = map.get(d.id)!
    if (d.parentId && map.has(d.parentId)) {
      map.get(d.parentId)!.children!.push(node)
    } else if (!d.parentId) {
      roots.push(node)
    }
  })
  return roots
}

/** 扁平化树（用于树表 default-expand-all） */
export function flattenDeptTree(nodes: DeptTreeNode[]): DeptTreeNode[] {
  const result: DeptTreeNode[] = []
  function walk(list: DeptTreeNode[]) {
    list.forEach((n) => {
      result.push(n)
      if (n.children?.length) walk(n.children)
    })
  }
  walk(nodes)
  return result
}

/** 获取部门完整路径，如 销售部/运营组 */
export function resolveDeptPath(deptId: number, depts: Department[]): string {
  const parts: string[] = []
  let current = depts.find((d) => d.id === deptId)
  while (current) {
    parts.unshift(current.name)
    current = current.parentId ? depts.find((d) => d.id === current!.parentId) : undefined
  }
  return parts.join('/')
}

/** 根据路径查找部门 */
export function findDeptByPath(path: string, depts: Department[]): Department | undefined {
  const normalized = path.trim()
  return depts.find((d) => resolveDeptPath(d.id, depts) === normalized)
}

/** 获取部门层级（根为 1） */
export function getDeptLevel(deptId: number, depts: Department[]): number {
  let level = 0
  let current = depts.find((d) => d.id === deptId)
  while (current) {
    level++
    current = current.parentId ? depts.find((d) => d.id === current!.parentId) : undefined
  }
  return level
}

/** 获取某部门及其所有下级部门 ID */
export function collectDescendantIds(deptId: number, depts: Department[]): number[] {
  const ids = [deptId]
  depts.filter((d) => d.parentId === deptId).forEach((child) => {
    ids.push(...collectDescendantIds(child.id, depts))
  })
  return ids
}

/** 统计部门成员数 */
export function countDeptMembers(
  deptId: number,
  users: User[],
  depts: Department[],
  directOnly = false,
): number {
  const path = resolveDeptPath(deptId, depts)
  return users.filter((u) => {
    if (directOnly) return u.dept === path
    return u.dept === path || u.dept.startsWith(`${path}/`)
  }).length
}

/** 同步各部门 memberCount */
export function syncDeptMemberCounts(depts: Department[], users: User[]): void {
  depts.forEach((d) => {
    d.memberCount = countDeptMembers(d.id, users, depts, false)
  })
}

/** 用户是否为该部门负责人 */
export function isDeptLeader(user: User, dept: Department): boolean {
  if (!dept.leader) return false
  return dept.leader
    .split(/[,，]/)
    .map((s) => s.trim())
    .includes(user.realName)
}

/** 获取用户直属部门节点 */
export function getUserDirectDept(user: User, depts: Department[]): Department | undefined {
  return findDeptByPath(user.dept, depts)
}

/** 负责人层级标签，如 二级部门负责人 */
export function deptHeadLabel(deptId: number, depts: Department[]): string {
  const level = getDeptLevel(deptId, depts)
  if (level <= 1) return '一级部门负责人'
  if (level === 2) return '二级部门负责人'
  return `${level}级部门负责人`
}

/** 树选择器选项（带缩进） */
export function deptSelectOptions(depts: Department[]): { label: string; value: number }[] {
  const tree = buildDeptTree(depts)
  const options: { label: string; value: number }[] = []
  function walk(nodes: DeptTreeNode[], depth: number) {
    nodes.forEach((n) => {
      options.push({ label: `${'　'.repeat(depth)}${n.name}`, value: n.id })
      if (n.children?.length) walk(n.children, depth + 1)
    })
  }
  walk(tree, 0)
  return options
}
