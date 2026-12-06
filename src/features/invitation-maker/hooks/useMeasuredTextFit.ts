"use client"

import { useEffect, useMemo, useState } from "react"
import { getCardFont } from "../config/card-fonts"
import type { CardFontId } from "../config/card-fonts"
import { fitTextToWidth } from "../domain/fit-text"
import type { FitTextOptions, FitTextResult, MeasureText } from "../domain/fit-text"

type MeasuredFitResult = FitTextResult & { ready: boolean }

type FitState = {
  key: string
  result: FitTextResult
}

export function useMeasuredTextFit(
  text: string,
  fontId: CardFontId,
  options: FitTextOptions,
  fontWeight: 400 | 700 = 700
): MeasuredFitResult {
  const font = getCardFont(fontId)
  const fontFamily = font.nextFont.style.fontFamily
  const stableOptions = useMemo(() => ({
    maxWidth: options.maxWidth,
    maxFontSize: options.maxFontSize,
    minFontSize: options.minFontSize,
    maxLines: options.maxLines,
    precision: options.precision,
  }), [options.maxWidth, options.maxFontSize, options.minFontSize, options.maxLines, options.precision])
  const key = JSON.stringify([
    text,
    fontFamily,
    fontWeight,
    stableOptions.maxWidth,
    stableOptions.maxFontSize,
    stableOptions.minFontSize,
    stableOptions.maxLines,
    stableOptions.precision,
  ])
  const [fitState, setFitState] = useState<FitState | null>(null)
  const approximateFit = useMemo(
    () => fitTextToWidth(text, stableOptions, approximateMeasureText),
    [text, stableOptions]
  )

  useEffect(() => {
    let cancelled = false

    async function measureAfterFontLoad() {
      try {
        await document.fonts.load(`${fontWeight} ${stableOptions.maxFontSize}px ${fontFamily}`, text || font.sample)
        await document.fonts.ready
      } catch {
        // Keep rendering with canvas or the deterministic fallback when a web font fails.
      }

      if (cancelled) return
      const context = getMeasureContext()
      const measureText: MeasureText = context
        ? (value, fontSize) => {
            context.font = `${fontWeight} ${fontSize}px ${fontFamily}`
            return context.measureText(value).width
          }
        : approximateMeasureText
      setFitState({ key, result: fitTextToWidth(text, stableOptions, measureText) })
    }

    void measureAfterFontLoad()
    return () => {
      cancelled = true
    }
  }, [font.sample, fontFamily, fontWeight, key, stableOptions, text])

  const currentFit = fitState?.result ?? approximateFit
  return { ...currentFit, ready: fitState?.key === key }
}

let measureContext: CanvasRenderingContext2D | null | undefined

function getMeasureContext(): CanvasRenderingContext2D | null {
  if (measureContext !== undefined) return measureContext
  if (typeof document === "undefined") {
    measureContext = null
    return measureContext
  }
  const canvas = document.createElement("canvas")
  measureContext = canvas.getContext("2d")
  return measureContext
}

const approximateMeasureText: MeasureText = (value, fontSize) => {
  let units = 0
  for (const character of Array.from(value)) units += /\s/u.test(character) ? 0.3 : 0.58
  return units * fontSize
}
