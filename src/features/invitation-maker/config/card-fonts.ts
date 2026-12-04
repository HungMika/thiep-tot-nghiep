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
import type { CardFontId } from "../domain/types"

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-playfair",
})
const lora = Lora({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-lora",
})
const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-cormorant",
})
const merriweather = Merriweather({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-merriweather",
})
const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "500", "600", "700"],
  variable: "--font-card-be-vietnam",
})
const montserrat = Montserrat({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-montserrat",
})
const dancing = Dancing_Script({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-dancing",
})
const quicksand = Quicksand({
  subsets: ["latin", "vietnamese"],
  display: "swap",
  weight: ["400", "700"],
  variable: "--font-card-quicksand",
})

export const CARD_FONT_VARIABLE_CLASSES: Record<CardFontId, string> = {
  "playfair-display": playfair.variable,
  lora: lora.variable,
  "cormorant-garamond": cormorant.variable,
  merriweather: merriweather.variable,
  "be-vietnam-pro": beVietnam.variable,
  montserrat: montserrat.variable,
  "dancing-script": dancing.variable,
  quicksand: quicksand.variable,
}
