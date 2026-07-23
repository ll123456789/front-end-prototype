import type { Department, ListParams, ListResult, User } from '@/types'
import {
  buildDeptTree,
  collectDescendantIds,
  countDeptMembers,
  findDeptByPath,
  resolveDeptPath,
  syncDeptMemberCounts,
} from '@/utils/dept'
import { departments, users } from './data'

const DELAY = 300
function delay<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), DELAY))
}

let nextDeptId = departments.reduce((max, d) => Math.max(max, d.id), 0) + 1

export interface MemberListParams extends ListParams {
  deptId?: number
  directOnly?: boolean
}

export interface DeptTreeListParams extends ListParams {
  /** 部门树筛选：名称关键词 */
  name?: string
}

function filterMembers(params: MemberListParams): User[] {
  let result = [...users]

  const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
  const kwField = params.keywordField as keyof User | undefined
  if (keyword) {
    const fields: (keyof User)[] =
      kwField === 'username' || kwField === 'realName' || kwField === 'phone' || kwField === 'email'
        ? [kwField]
        : ['username', 'realName', 'phone', 'email']
    result = result.filter((u) =>
      fields.some((f) => String(u[f] ?? '').toLowerCase().includes(keyword)),
    )
  }

  if (params.role && params.role !== 'all') {
    result = result.filter((u) => u.role === params.role)
  }
  if (params.status && params.status !== 'all') {
    result = result.filter((u) => u.status === params.status)
  }

  if (params.deptId) {
    const path = resolveDeptPath(params.deptId, departments)
    if (params.directOnly) {
      result = result.filter((u) => u.dept === path)
    } else {
      result = result.filter((u) => u.dept === path || u.dept.startsWith(`${path}/`))
    }
  }

  return result
}

function filterDeptTree(params: DeptTreeListParams): Department[] {
  let result = [...departments]
  syncDeptMemberCounts(result, users)

  const keyword = (params.keyword ?? params.name ?? '').toString().trim().toLowerCase()
  if (keyword) {
    result = result.filter(
      (d) =>
        d.name.toLowerCase().includes(keyword) ||
        d.leader.toLowerCase().includes(keyword),
    )
  }
  if (params.leader && params.leader !== 'all') {
    result = result.filter((d) =>
      d.leader
        .split(/[,，]/)
        .map((s) => s.trim())
        .includes(String(params.leader)),
    )
  }
  if (params.status && params.status !== 'all') {
    result = result.filter((d) => d.status === params.status)
  }
  return result
}

export const orgApi = {
  getDeptTree() {
    syncDeptMemberCounts(departments, users)
    return delay(buildDeptTree(departments))
  },

  listMembers(params: MemberListParams = {}) {
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    const filtered = filterMembers(params)
    const start = (page - 1) * pageSize
    return delay({
      list: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    } satisfies ListResult<User>)
  },

  listAssignableUsers(params: ListParams & { deptId: number; excludeAssigned?: boolean } = { deptId: 0 }) {
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    let result = [...users]

    const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
    const kwField = params.keywordField as keyof User | undefined
    if (keyword) {
      const fields: (keyof User)[] =
        kwField === 'username' || kwField === 'realName' ? [kwField] : ['username', 'realName', 'phone']
      result = result.filter((u) =>
        fields.some((f) => String(u[f] ?? '').toLowerCase().includes(keyword)),
      )
    }

    if (params.excludeAssigned !== false && params.deptId) {
      const path = resolveDeptPath(params.deptId, departments)
      const descendantIds = collectDescendantIds(params.deptId, departments)
      result = result.filter((u) => {
        const userDept = findDeptByPath(u.dept, departments)
        if (!userDept) return true
        return !descendantIds.includes(userDept.id) && u.dept !== path
      })
    }

    const start = (page - 1) * pageSize
    return delay({
      list: result.slice(start, start + pageSize),
      total: result.length,
      page,
      pageSize,
    } satisfies ListResult<User>)
  },

  listDeptTable(params: DeptTreeListParams = {}) {
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    const filtered = filterDeptTree(params)
    const start = (page - 1) * pageSize
    return delay({
      list: filtered.slice(start, start + pageSize),
      total: filtered.length,
      page,
      pageSize,
    } satisfies ListResult<Department>)
  },

  assignUsers(deptId: number, userIds: number[]) {
    const path = resolveDeptPath(deptId, departments)
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) user.dept = path
    })
    syncDeptMemberCounts(departments, users)
    return delay(undefined)
  },

  removeUsers(deptId: number, userIds: number[]) {
    const root = departments.find((d) => !d.parentId)
    const fallback = root ? resolveDeptPath(root.id, departments) : ''
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) {
        const userDept = findDeptByPath(user.dept, departments)
        if (userDept && (userDept.id === deptId || user.dept.startsWith(resolveDeptPath(deptId, departments)))) {
          user.dept = fallback
        }
      }
    })
    syncDeptMemberCounts(departments, users)
    return delay(undefined)
  },

  changeDept(userIds: number[], targetDeptId: number) {
    const path = resolveDeptPath(targetDeptId, departments)
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) user.dept = path
    })
    syncDeptMemberCounts(departments, users)
    return delay(undefined)
  },

  setSupervisor(userIds: number[], supervisorName: string) {
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) user.supervisor = supervisorName
    })
    return delay(undefined)
  },

  removeSupervisor(userIds: number[]) {
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) user.supervisor = ''
    })
    return delay(undefined)
  },

  setDeptLeader(deptId: number, leaderNames: string[]) {
    const dept = departments.find((d) => d.id === deptId)
    if (dept) dept.leader = leaderNames.join(', ')
    return delay(dept)
  },

  createDept(payload: {
    name: string
    parentId: number | null
    leader?: string
  }) {
    const parent = payload.parentId ? departments.find((d) => d.id === payload.parentId) : undefined
    const now = new Date().toISOString()
    const record: Department = {
      id: nextDeptId++,
      name: payload.name,
      parentId: payload.parentId,
      parentName: parent ? parent.name : '-',
      leader: payload.leader ?? '',
      memberCount: 0,
      status: 'enabled',
      createdAt: now,
      updatedAt: now,
    }
    departments.unshift(record)
    return delay(record)
  },

  updateDept(id: number, payload: Partial<Department>) {
    const index = departments.findIndex((d) => d.id === id)
    if (index === -1) return Promise.reject(new Error('记录不存在'))
    if (payload.parentId !== undefined) {
      const parent = payload.parentId ? departments.find((d) => d.id === payload.parentId) : undefined
      payload.parentName = parent ? parent.name : '-'
    }
    departments[index] = {
      ...departments[index],
      ...payload,
      id,
      updatedAt: new Date().toISOString(),
    }
    return delay(departments[index])
  },

  toggleDeptStatus(id: number) {
    const dept = departments.find((d) => d.id === id)
    if (!dept) return Promise.reject(new Error('记录不存在'))
    dept.status = dept.status === 'enabled' ? 'disabled' : 'enabled'
    return delay(dept)
  },

  removeDept(id: number) {
    const index = departments.findIndex((d) => d.id === id)
    if (index !== -1) departments.splice(index, 1)
    return delay(undefined)
  },
}
