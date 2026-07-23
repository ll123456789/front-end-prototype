/** 金额格式化为人民币 */
export function formatCurrency(value: number | undefined | null, symbol = '¥'): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '-'
  return `${symbol}${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
}

/** 日期时间统一格式 yyyy-MM-dd HH:mm */
export function formatDateTime(value: string | undefined | null): string {
  if (!value) return '-'
  const d = new Date(value)
  if (Number.isNaN(d.getTime())) return value
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 仅日期 */
export function formatDate(value: string | undefined | null): string {
  const s = formatDateTime(value)
  return s === '-' ? s : s.slice(0, 10)
}

/** 数量千分位 */
export function formatNumber(value: number | undefined | null): string {
  if (value === undefined || value === null || Number.isNaN(value)) return '-'
  return value.toLocaleString()
}

/** 按格式类型统一格式化（列表 / 详情共用） */
export function applyFormat(format: string | undefined, value: unknown): string {
  switch (format) {
    case 'currency':
      return formatCurrency(value as number)
    case 'datetime':
      return formatDateTime(value as string)
    case 'date':
      return formatDate(value as string)
    case 'number':
      return formatNumber(value as number)
    default:
      if (Array.isArray(value)) return value.length ? value.join('; ') : '-'
      return value === undefined || value === null || value === '' ? '-' : String(value)
  }
}
