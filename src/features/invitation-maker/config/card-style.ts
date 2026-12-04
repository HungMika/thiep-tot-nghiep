import type { CSSProperties } from "react"
import type { CardColors, CardFontId, CardStyle } from "../domain/types"

const VIETNAMESE_FONT_SAMPLE = "Nguyễn Thị Hồng Ánh, Phạm Quỳnh Như, Đặng Thùy Dương"

export const CARD_FONTS = [
  { id: "playfair-display", label: "Playfair Display", cssVar: "--font-card-playfair", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "lora", label: "Lora", cssVar: "--font-card-lora", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "cormorant-garamond", label: "Cormorant Garamond", cssVar: "--font-card-cormorant", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "merriweather", label: "Merriweather", cssVar: "--font-card-merriweather", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "be-vietnam-pro", label: "Be Vietnam Pro", cssVar: "--font-card-be-vietnam", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "montserrat", label: "Montserrat", cssVar: "--font-card-montserrat", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "dancing-script", label: "Dancing Script", cssVar: "--font-card-dancing", sample: VIETNAMESE_FONT_SAMPLE },
  { id: "quicksand", label: "Quicksand", cssVar: "--font-card-quicksand", sample: VIETNAMESE_FONT_SAMPLE },
] as const satisfies readonly {
  id: CardFontId
  label: string
  cssVar: string
  sample: string
}[]

export type CardFontDefinition = (typeof CARD_FONTS)[number]

export type CardColorSwatch = {
  name: string
  hex: string
}

export type CardThemePreset = CardStyle & {
  name: string
  colors: CardColors
}

export const CARD_COLOR_SWATCHES: Record<keyof CardColors, readonly CardColorSwatch[]> = {
  background: [
    { name: "Kem ấm", hex: "#FFF8F2" },
    { name: "Hồng phấn", hex: "#FFF1F4" },
    { name: "Trắng tinh", hex: "#FFFFFF" },
    { name: "Xanh sương", hex: "#EDF4FC" },
    { name: "Lá non", hex: "#F0F6EC" },
    { name: "Tím khói", hex: "#F4F0F8" },
    { name: "Cát ấm", hex: "#F5E9D9" },
    { name: "Than đêm", hex: "#211D25" },
  ],
  accent: [
    { name: "Đồng champagne", hex: "#C99462" },
    { name: "Hồng mận", hex: "#AC4E72" },
    { name: "Xanh navy", hex: "#496F9F" },
    { name: "Xanh ô liu", hex: "#628250" },
    { name: "Vàng kim", hex: "#D4AF72" },
    { name: "Nâu gỗ", hex: "#7A5A3A" },
    { name: "Hồng đất", hex: "#AD6C61" },
    { name: "Xám bạc", hex: "#79818A" },
  ],
  titleText: [
    { name: "Trắng", hex: "#FFFFFF" },
    { name: "Kem sáng", hex: "#FFF7E5" },
    { name: "Nâu đậm", hex: "#3D2B1F" },
    { name: "Hồng rượu", hex: "#7C2947" },
    { name: "Xanh navy", hex: "#18304D" },
    { name: "Xanh rừng", hex: "#263D2A" },
    { name: "Xám than", hex: "#30343B" },
    { name: "Tím mực", hex: "#382A46" },
  ],
  bodyText: [
    { name: "Nâu sẫm", hex: "#3D2B1F" },
    { name: "Mận trầm", hex: "#4B2838" },
    { name: "Xanh mực", hex: "#18304D" },
    { name: "Xanh lá đậm", hex: "#263D2A" },
    { name: "Than chì", hex: "#2B2B2B" },
    { name: "Tím nho", hex: "#3F3153" },
    { name: "Xanh cổ vịt", hex: "#1F4B4B" },
    { name: "Kem ngà", hex: "#F1E8D7" },
  ],
  photoOverlay: [
    { name: "Nâu trầm", hex: "#241A14" },
    { name: "Mận đêm", hex: "#3B1528" },
    { name: "Navy sâu", hex: "#10243D" },
    { name: "Xanh thông", hex: "#172C1B" },
    { name: "Than đen", hex: "#120F15" },
    { name: "Xám đá", hex: "#272727" },
    { name: "Xanh khói", hex: "#1B2430" },
    { name: "Tím mận", hex: "#3A2444" },
  ],
}

export const CARD_THEME_PRESETS: readonly CardThemePreset[] = [
  {
    presetId: "warm-cream",
    name: "Kem ấm",
    titleFontId: "playfair-display",
    bodyFontId: "be-vietnam-pro",
    colors: {
      background: "#FFF8F2",
      accent: "#C99462",
      titleText: "#FFFFFF",
      bodyText: "#3D2B1F",
      photoOverlay: "#241A14",
    },
    shadeOpacity: 35,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
  {
    presetId: "blush-pink",
    name: "Hồng phấn",
    titleFontId: "lora",
    bodyFontId: "quicksand",
    colors: {
      background: "#FFF1F4",
      accent: "#AC4E72",
      titleText: "#FFFFFF",
      bodyText: "#4B2838",
      photoOverlay: "#3B1528",
    },
    shadeOpacity: 43,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
  {
    presetId: "navy-blue",
    name: "Xanh navy",
    titleFontId: "merriweather",
    bodyFontId: "montserrat",
    colors: {
      background: "#EDF4FC",
      accent: "#496F9F",
      titleText: "#FFFFFF",
      bodyText: "#18304D",
      photoOverlay: "#10243D",
    },
    shadeOpacity: 50,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
  {
    presetId: "soft-green",
    name: "Xanh lá nhạt",
    titleFontId: "cormorant-garamond",
    bodyFontId: "be-vietnam-pro",
    colors: {
      background: "#F0F6EC",
      accent: "#628250",
      titleText: "#FFFFFF",
      bodyText: "#263D2A",
      photoOverlay: "#172C1B",
    },
    shadeOpacity: 42,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
  {
    presetId: "luxury-dark",
    name: "Tối sang trọng",
    titleFontId: "dancing-script",
    bodyFontId: "merriweather",
    colors: {
      background: "#211D25",
      accent: "#D4AF72",
      titleText: "#FFF7E5",
      bodyText: "#F1E8D7",
      photoOverlay: "#120F15",
    },
    shadeOpacity: 58,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
  {
    presetId: "minimal-white",
    name: "Trắng tối giản",
    titleFontId: "montserrat",
    bodyFontId: "be-vietnam-pro",
    colors: {
      background: "#FFFFFF",
      accent: "#7A5A3A",
      titleText: "#FFFFFF",
      bodyText: "#2B2B2B",
      photoOverlay: "#272727",
    },
    shadeOpacity: 32,
    bodyBlend: { bodyEdgeBlur: 0, bodyEdgeFade: 0 },
  },
]

const DEFAULT_PRESET = CARD_THEME_PRESETS[0]

export const DEFAULT_CARD_STYLE: CardStyle = {
  presetId: DEFAULT_PRESET.presetId,
  titleFontId: DEFAULT_PRESET.titleFontId,
  bodyFontId: DEFAULT_PRESET.bodyFontId,
  colors: { ...DEFAULT_PRESET.colors },
  shadeOpacity: DEFAULT_PRESET.shadeOpacity,
  bodyBlend: { ...DEFAULT_PRESET.bodyBlend },
}

function getCardFont(fontId: CardFontId): CardFontDefinition {
  return CARD_FONTS.find((font) => font.id === fontId) ?? CARD_FONTS[0]
}

export function cardStyleToCssVars(style: CardStyle): CSSProperties {
  const titleFont = getCardFont(style.titleFontId)
  const bodyFont = getCardFont(style.bodyFontId)
  const bodyBlend = style.bodyBlend ?? DEFAULT_CARD_STYLE.bodyBlend

  return {
    "--card-bg": style.colors.background,
    "--card-accent": style.colors.accent,
    "--card-title": style.colors.titleText,
    "--card-text": style.colors.bodyText,
    "--card-shade": style.colors.photoOverlay,
    "--card-shade-opacity": String(style.shadeOpacity / 100),
    "--card-body-edge-fade": `${Math.max(0, Math.min(100, bodyBlend.bodyEdgeFade)) * 0.18}cqw`,
    "--card-body-edge-blur": `${Math.max(0, Math.min(100, bodyBlend.bodyEdgeBlur)) * 0.01}cqw`,
    "--card-font-title": `var(${titleFont.cssVar}, Georgia, serif)`,
    "--card-font-body": `var(${bodyFont.cssVar}, Arial, sans-serif)`,
  } as CSSProperties
}
