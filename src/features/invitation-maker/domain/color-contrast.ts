export type RgbColor = readonly [red: number, green: number, blue: number]

const HEX_COLOR_PATTERN = /^#?([0-9a-f]{6})$/i

export function parseHexColor(color: string): RgbColor | null {
  const match = HEX_COLOR_PATTERN.exec(color)
  if (!match) return null

  const hex = match[1]
  return [
    Number.parseInt(hex.slice(0, 2), 16),
    Number.parseInt(hex.slice(2, 4), 16),
    Number.parseInt(hex.slice(4, 6), 16),
  ]
}

export function getContrastRatio(firstColor: string, secondColor: string): number {
  const firstLuminance = getRelativeLuminance(firstColor)
  const secondLuminance = getRelativeLuminance(secondColor)
  const lighter = Math.max(firstLuminance, secondLuminance)
  const darker = Math.min(firstLuminance, secondLuminance)
  return (lighter + 0.05) / (darker + 0.05)
}

export function safeContrastRatio(firstColor: string, secondColor: string): number | null {
  try {
    return getContrastRatio(firstColor, secondColor)
  } catch {
    return null
  }
}

export function pickReadableInk(background: string, light: string, dark: string): string {
  const lightRatio = safeContrastRatio(background, light)
  const darkRatio = safeContrastRatio(background, dark)
  if (lightRatio === null || darkRatio === null) return light
  return lightRatio >= darkRatio ? light : dark
}

export function isLightColor(color: string): boolean {
  return getRelativeLuminance(color) > 0.5
}

function getRelativeLuminance(color: string): number {
  const channels = parseHexColor(color)
  if (!channels) throw new TypeError("Mã màu không hợp lệ. Vui lòng dùng mã màu HEX gồm 6 ký tự.")

  const [red, green, blue] = channels
    .map((channel) => channel / 255)
    .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue
}
