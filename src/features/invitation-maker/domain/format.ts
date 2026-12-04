const ISO_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/

export function formatEventDate(value: string): string {
  const match = ISO_DATE_PATTERN.exec(value)
  if (!match || !isValidEventDate(value)) return ""

  const [, year, month, day] = match
  return `${day}/${month}/${year}`
}

export function isValidEventDate(value: string): boolean {
  const match = ISO_DATE_PATTERN.exec(value)
  if (!match) return false

  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (year < 1 || month < 1 || month > 12 || day < 1) return false

  const leapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0)
  const daysInMonth = [31, leapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]
  return day <= daysInMonth[month - 1]
}
