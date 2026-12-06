export type FitTextOptions = {
  maxWidth: number
  maxFontSize: number
  minFontSize: number
  maxLines: number
  precision?: number
}

export type FitTextResult = {
  fontSize: number
  lines: string[]
}

export type MeasureText = (text: string, fontSize: number) => number

export function fitTextToWidth(text: string, options: FitTextOptions, measureText: MeasureText): FitTextResult {
  const normalizedText = text.trim().replace(/\s+/gu, " ")
  if (!normalizedText) return { fontSize: options.maxFontSize, lines: [] }

  const maxWidth = Math.max(1, options.maxWidth)
  const maxFontSize = Math.max(1, options.maxFontSize)
  const requestedMin = Math.max(1, Math.min(options.minFontSize, maxFontSize))
  const maxLines = Math.max(1, Math.floor(options.maxLines))
  const precision = Math.max(0.01, options.precision ?? 0.1)

  let low = requestedMin
  let lowLines = wrapMeasuredText(normalizedText, low, maxWidth, measureText)
  if (lowLines.length > maxLines) {
    low = 1
    lowLines = wrapMeasuredText(normalizedText, low, maxWidth, measureText)
  }

  let high = maxFontSize
  let bestFontSize = low
  let bestLines = lowLines

  while (high - low >= precision) {
    const candidateFontSize = (low + high) / 2
    const candidateLines = wrapMeasuredText(normalizedText, candidateFontSize, maxWidth, measureText)

    if (candidateLines.length <= maxLines) {
      bestFontSize = candidateFontSize
      bestLines = candidateLines
      low = candidateFontSize
    } else {
      high = candidateFontSize
    }
  }

  return { fontSize: bestFontSize, lines: bestLines }
}

function wrapMeasuredText(text: string, fontSize: number, maxWidth: number, measureText: MeasureText): string[] {
  const lines: string[] = []
  let currentLine = ""

  for (const word of text.split(" ")) {
    const candidate = currentLine ? `${currentLine} ${word}` : word
    if (measureText(candidate, fontSize) <= maxWidth) {
      currentLine = candidate
      continue
    }

    if (currentLine) {
      lines.push(currentLine)
      currentLine = ""
    }

    const wordLines = splitLongWord(word, fontSize, maxWidth, measureText)
    if (wordLines.length > 1) lines.push(...wordLines.slice(0, -1))
    currentLine = wordLines[wordLines.length - 1] ?? ""
  }

  if (currentLine) lines.push(currentLine)
  return lines
}

function splitLongWord(word: string, fontSize: number, maxWidth: number, measureText: MeasureText): string[] {
  const chunks: string[] = []
  let current = ""

  for (const character of Array.from(word)) {
    const candidate = `${current}${character}`
    if (current && measureText(candidate, fontSize) > maxWidth) {
      chunks.push(current)
      current = character
    } else {
      current = candidate
    }
  }

  if (current) chunks.push(current)
  return chunks
}
