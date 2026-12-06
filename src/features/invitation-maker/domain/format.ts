export const MIN_EVENT_YEAR = 2000
export const MAX_EVENT_YEAR = 2100

const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export type ParsedIsoDate = {
  year: number
  month: number
  day: number
}

export function parseIsoDate(value: string): ParsedIsoDate | null {
  const match = ISO_DATE_PATTERN.exec(value)
  if (!match) return null

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < MIN_EVENT_YEAR || year > MAX_EVENT_YEAR || month < 1 || month > 12 || day < 1) return null

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  if (day > daysInMonth[month - 1]) return null

  return { year, month, day }
}

export function formatEventDate(value: string): string {
  const parsed = parseIsoDate(value)
  if (!parsed) return ""

  const day = String(parsed.day).padStart(2, "0")
  const month = String(parsed.month).padStart(2, "0")
  return `${day}/${month}/${parsed.year}`
}

export function isValidEventDate(value: string): boolean {
  return parseIsoDate(value) !== null
}
