import {
  Be_Vietnam_Pro,
  Cormorant_Garamond,
  Dancing_Script,
  Lora,
  Merriweather,
  Montserrat,
  Playfair_Display,
  Quicksand,
} from "next/font/google"

const VIETNAMESE_FONT_SAMPLE = "Nguyễn Thị Hồng Ánh, Phạm Quỳnh Như, Đặng Thùy Dương"

const playfairDisplay = Playfair_Display({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-playfair" })
const lora = Lora({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-lora", preload: false })
const cormorantGaramond = Cormorant_Garamond({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-cormorant", preload: false })
const merriweather = Merriweather({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-merriweather", preload: false })
const beVietnamPro = Be_Vietnam_Pro({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "500", "600", "700"], variable: "--font-card-be-vietnam" })
const montserrat = Montserrat({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-montserrat", preload: false })
const dancingScript = Dancing_Script({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-dancing", preload: false })
const quicksand = Quicksand({ subsets: ["latin", "vietnamese"], display: "swap", weight: ["400", "700"], variable: "--font-card-quicksand", preload: false })

export const CARD_FONTS = [
  {
    id: "playfair-display",
    label: "Playfair Display",
    cssVar: "--font-card-playfair",
    nextFont: playfairDisplay,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "lora",
    label: "Lora",
    cssVar: "--font-card-lora",
    nextFont: lora,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "cormorant-garamond",
    label: "Cormorant Garamond",
    cssVar: "--font-card-cormorant",
    nextFont: cormorantGaramond,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "merriweather",
    label: "Merriweather",
    cssVar: "--font-card-merriweather",
    nextFont: merriweather,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "be-vietnam-pro",
    label: "Be Vietnam Pro",
    cssVar: "--font-card-be-vietnam",
    nextFont: beVietnamPro,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "montserrat",
    label: "Montserrat",
    cssVar: "--font-card-montserrat",
    nextFont: montserrat,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "dancing-script",
    label: "Dancing Script",
    cssVar: "--font-card-dancing",
    nextFont: dancingScript,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
  {
    id: "quicksand",
    label: "Quicksand",
    cssVar: "--font-card-quicksand",
    nextFont: quicksand,
    sample: VIETNAMESE_FONT_SAMPLE,
  },
] as const satisfies readonly {
  id: string
  label: string
  cssVar: string
  nextFont: { className: string; variable: string }
  sample: string
}[]

export type CardFontId = (typeof CARD_FONTS)[number]["id"]
export type CardFontDefinition = (typeof CARD_FONTS)[number]

export function getCardFont(fontId: CardFontId): CardFontDefinition {
  const font = CARD_FONTS.find((candidate) => candidate.id === fontId)
  if (!font) throw new Error("Không tìm thấy cấu hình phông chữ.")
  return font
}
