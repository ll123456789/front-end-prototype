import type { LoginUser } from '@/types'

const TOKEN_KEY = 'erp_token'
const USER_KEY = 'erp_user'

export function isLoggedIn(): boolean {
  return !!localStorage.getItem(TOKEN_KEY)
}

export function login(username: string, password: string): Promise<LoginUser> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (username === 'admin' && password === '123456') {
        const user: LoginUser = { username: 'admin', realName: '系统管理员' }
        localStorage.setItem(TOKEN_KEY, `mock-token-${Date.now()}`)
        localStorage.setItem(USER_KEY, JSON.stringify(user))
        resolve(user)
      } else {
        reject(new Error('账号或密码错误（默认 admin / 123456）'))
      }
    }, 300)
  })
}

export function logout(): void {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

export function getCurrentUser(): LoginUser {
  const raw = localStorage.getItem(USER_KEY)
  if (raw) {
    try {
      return JSON.parse(raw) as LoginUser
    } catch {
      /* fallthrough */
    }
  }
  return { username: 'admin', realName: '系统管理员' }
}
