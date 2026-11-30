const months = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند']
const epochDay = Date.UTC(1979, 2, 21) / 86400000

function isLeap(year: number): boolean {
  const t = ((year - 474) % 2820 + 2820) % 2820 + 474 + 38
  return (t * 682) % 2816 < 682
}
const yearLength = (year: number) => (isLeap(year) ? 366 : 365)

export function toJalali(date: Date): { year: number; month: number; day: number; monthName: string } {
  let remaining = Math.floor(date.getTime() / 86400000) - epochDay
  let year = 1358
  if (remaining >= 0) {
    while (remaining >= yearLength(year)) { remaining -= yearLength(year); year++ }
  } else {
    while (remaining < 0) { year--; remaining += yearLength(year) }
  }
  let month = 1
  for (; month <= 12; month++) {
    const len = month <= 6 ? 31 : month === 12 ? (isLeap(year) ? 30 : 29) : 30
    if (remaining < len) break
    remaining -= len
  }
  return { year, month, day: remaining + 1, monthName: months[month - 1]! }
}

export function jalaliString(date: Date): string {
  const d = toJalali(date)
  return `${d.year}/${String(d.month).padStart(2, '0')}/${String(d.day).padStart(2, '0')}`
}

const digits = ['۰','۱','۲','۳','۴','۵','۶','۷','۸','۹']
export function faDigits(value: string | number): string {
  return String(value).replace(/[0-9]/g, (d) => digits[Number(d)]!)
}

export function money(value: number, decimals = 0): string {
  return `${faDigits(value.toLocaleString('en-US', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }))} ریال`
}

export function evaluate(expression: string): number | null {
  try {
    const normalized = expression
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[×x]/g, '*').replace(/÷/g, '/').replace(/−/g, '-')
    if (!/^[0-9+\-*/(). ]+$/.test(normalized)) return null
    const value = Function(`"use strict";return (${normalized})`)() as unknown
    return typeof value === 'number' && Number.isFinite(value) ? value : null
  } catch { return null }
}
