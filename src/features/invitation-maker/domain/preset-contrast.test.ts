import { describe, expect, it, vi } from "vitest"
import { CARD_THEME_PRESETS } from "../config/card-style"
import { getContrastRatio } from "../domain/color-contrast"
import { TEMPLATE_DEFINITIONS } from "../templates/definitions"

// `next/font/google` is replaced by Next.js at build time; under Vitest the
// runtime module is empty, so provide the shape `config/card-fonts.ts` expects.
vi.mock("next/font/google", () => {
  const createFont = () => ({
    className: "mock-font",
    variable: "--mock-font",
    style: { fontFamily: "mock-font" },
  })
  return {
    Playfair_Display: createFont,
    Lora: createFont,
    Cormorant_Garamond: createFont,
    Merriweather: createFont,
    Be_Vietnam_Pro: createFont,
    Montserrat: createFont,
    Dancing_Script: createFont,
    Quicksand: createFont,
  }
})

describe("preset contrast", () => {
  it("keeps every preset's text-on-surface contrast at or above its minimum ratio", () => {
    for (const preset of CARD_THEME_PRESETS) {
      for (const template of Object.values(TEMPLATE_DEFINITIONS)) {
        for (const pair of template.contrastPairs) {
          // Decorative accent contrast is surfaced as a warning in the UI; preset
          // text colors are the legibility requirement asserted here.
          if (pair.foreground === "accent") continue
          const ratio = getContrastRatio(preset.colors[pair.foreground], preset.colors[pair.background])
          expect(
            ratio,
            `${preset.presetId} / ${template.id} / ${pair.label}: ${ratio.toFixed(2)}:1 < ${pair.minRatio}:1`
          ).toBeGreaterThanOrEqual(pair.minRatio)
        }
      }
    }
  })
})
