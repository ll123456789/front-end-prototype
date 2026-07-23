import type { ListParams, ListResult, Role, User } from '@/types'
import {
  defaultDataPermissions,
  defaultFieldPermissions,
  defaultFuncPermissions,
} from '@/constants/rolePermissions'
import { roles, users } from './data'

const DELAY = 300
function delay<T>(data: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), DELAY))
}

let nextRoleId = roles.reduce((max, r) => Math.max(max, r.id), 0) + 1

function ensureRolePerms(role: Role) {
  if (!role.funcPermissions) {
    role.funcPermissions = defaultFuncPermissions(role.isSystem)
  }
  if (!role.fieldPermissions) {
    role.fieldPermissions = defaultFieldPermissions()
  }
  if (!role.dataPermissions) {
    role.dataPermissions = defaultDataPermissions(role.isSystem)
  }
}

roles.forEach(ensureRolePerms)

export const roleOrgApi = {
  listRoles(keyword = '') {
    const kw = keyword.trim().toLowerCase()
    let list = [...roles]
    if (kw) {
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(kw) ||
          r.description.toLowerCase().includes(kw),
      )
    }
    return delay(list)
  },

  getRole(id: number) {
    const role = roles.find((r) => r.id === id)
    if (role) ensureRolePerms(role)
    return delay(role)
  },

  createRole(payload: { name: string; description?: string }) {
    const now = new Date().toISOString()
    const record: Role = {
      id: nextRoleId++,
      name: payload.name,
      description: payload.description ?? '',
      isSystem: false,
      status: 'enabled',
      funcPermissions: defaultFuncPermissions(false),
      fieldPermissions: defaultFieldPermissions(),
      dataPermissions: defaultDataPermissions(false),
      createdAt: now,
      updatedAt: now,
      updatedBy: '系统管理员',
    }
    roles.unshift(record)
    return delay(record)
  },

  updateRole(id: number, payload: Partial<Pick<Role, 'name' | 'description'>>) {
    const index = roles.findIndex((r) => r.id === id)
    if (index === -1) return Promise.reject(new Error('角色不存在'))
    roles[index] = {
      ...roles[index],
      ...payload,
      updatedAt: new Date().toISOString(),
      updatedBy: '系统管理员',
    }
    return delay(roles[index])
  },

  removeRole(id: number) {
    const role = roles.find((r) => r.id === id)
    if (role?.isSystem) return Promise.reject(new Error('系统角色不可删除'))
    const index = roles.findIndex((r) => r.id === id)
    if (index !== -1) roles.splice(index, 1)
    return delay(undefined)
  },

  listRoleUsers(roleId: number, params: ListParams = {}) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) {
      return delay({ list: [], total: 0, page: 1, pageSize: 20 } satisfies ListResult<User>)
    }
    let result = users.filter((u) => u.role === role.name)
    const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
    if (keyword) {
      result = result.filter(
        (u) =>
          u.username.toLowerCase().includes(keyword) ||
          u.realName.toLowerCase().includes(keyword) ||
          u.phone.includes(keyword) ||
          u.email.toLowerCase().includes(keyword),
      )
    }
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    const start = (page - 1) * pageSize
    return delay({
      list: result.slice(start, start + pageSize),
      total: result.length,
      page,
      pageSize,
    } satisfies ListResult<User>)
  },

  listAssignableUsers(roleId: number, params: ListParams = {}) {
    const role = roles.find((r) => r.id === roleId)
    let result = users.filter((u) => !role || u.role !== role.name)
    const keyword = (params.keyword ?? '').toString().trim().toLowerCase()
    const kwField = params.keywordField as keyof User | undefined
    if (keyword) {
      const fields: (keyof User)[] =
        kwField === 'username' || kwField === 'realName' ? [kwField] : ['username', 'realName', 'phone']
      result = result.filter((u) =>
        fields.some((f) => String(u[f] ?? '').toLowerCase().includes(keyword)),
      )
    }
    const page = params.page ?? 1
    const pageSize = params.pageSize ?? 20
    const start = (page - 1) * pageSize
    return delay({
      list: result.slice(start, start + pageSize),
      total: result.length,
      page,
      pageSize,
    } satisfies ListResult<User>)
  },

  assignUsers(roleId: number, userIds: number[]) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user) user.role = role.name
    })
    return delay(undefined)
  },

  removeUsers(roleId: number, userIds: number[]) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    userIds.forEach((id) => {
      const user = users.find((u) => u.id === id)
      if (user && user.role === role.name) user.role = ''
    })
    return delay(undefined)
  },

  getFuncPermissions(roleId: number) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    ensureRolePerms(role)
    return delay({ ...role.funcPermissions! })
  },

  saveFuncPermissions(roleId: number, perms: Record<string, boolean>) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    role.funcPermissions = { ...perms }
    role.updatedAt = new Date().toISOString()
    return delay(role.funcPermissions)
  },

  getFieldPermissions(roleId: number) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    ensureRolePerms(role)
    return delay({ ...role.fieldPermissions! })
  },

  saveFieldPermissions(roleId: number, perms: Record<string, 'visible' | 'hidden'>) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    role.fieldPermissions = { ...perms }
    role.updatedAt = new Date().toISOString()
    return delay(role.fieldPermissions)
  },

  getDataPermissions(roleId: number) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    ensureRolePerms(role)
    return delay({ ...role.dataPermissions! })
  },

  saveDataPermissions(roleId: number, perms: Record<string, 'all' | 'owned'>) {
    const role = roles.find((r) => r.id === roleId)
    if (!role) return Promise.reject(new Error('角色不存在'))
    role.dataPermissions = { ...perms }
    role.updatedAt = new Date().toISOString()
    return delay(role.dataPermissions)
  },
}
