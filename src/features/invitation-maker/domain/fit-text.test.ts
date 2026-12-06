import { describe, expect, it } from "vitest"
import { fitTextToWidth } from "./fit-text"

const options = { maxWidth: 40, maxFontSize: 20, minFontSize: 10, maxLines: 2 }
const measureByCharacter = (text: string, fontSize: number) => Array.from(text).length * fontSize

describe("fitTextToWidth", () => {
  it("keeps the largest size when the text fits on one line", () => {
    const result = fitTextToWidth("AB", options, measureByCharacter)

    expect(result.fontSize).toBeCloseTo(20)
    expect(result.lines).toEqual(["AB"])
  })

  it("wraps into at most two measured lines before shrinking", () => {
    const result = fitTextToWidth("ABCD", options, measureByCharacter)

    expect(result.fontSize).toBeCloseTo(20)
    expect(result.lines).toEqual(["AB", "CD"])
  })

  it("shrinks until a multiword name fits within two lines", () => {
    const result = fitTextToWidth("AB CD EF", options, measureByCharacter)

    expect(result.fontSize).toBeLessThan(20)
    expect(result.lines).toHaveLength(2)
    expect(result.lines.join(" ")).toBe("AB CD EF")
  })

  it("breaks long unspaced names at measured character boundaries", () => {
    const result = fitTextToWidth("ABCDEFGHIJKL", options, measureByCharacter)

    expect(result.lines).toHaveLength(2)
    expect(result.lines.join("")).toBe("ABCDEFGHIJKL")
  })

  it("returns an empty result without overflow for empty text", () => {
    const result = fitTextToWidth("   ", options, measureByCharacter)

    expect(result.lines).toEqual([])
    expect(result.overflow).toBe(false)
  })

  it("handles a non-positive maxWidth without throwing or looping forever", () => {
    const result = fitTextToWidth("AB CD", { ...options, maxWidth: 0 }, measureByCharacter)

    expect(Number.isFinite(result.fontSize)).toBe(true)
    expect(result.lines.length).toBeGreaterThan(0)
  })

  it("never splits a combining sequence from its base letter", () => {
    const result = fitTextToWidth(
      "Nguye\u0302\u0303n",
      { maxWidth: 9, maxFontSize: 10, minFontSize: 10, maxLines: 20 },
      measureByCharacter
    )

    expect(result.lines.join("")).toBe("Nguye\u0302\u0303n")
    expect(result.lines).toContain("e\u0302\u0303")
    expect(result.lines.some((line) => /^[\u0300-\u036f]/u.test(line))).toBe(false)
  })

  it("reports overflow when the text cannot fit at the requested minFontSize", () => {
    const result = fitTextToWidth(
      "ABCDEF",
      { maxWidth: 40, maxFontSize: 20, minFontSize: 10, maxLines: 1 },
      measureByCharacter
    )

    expect(result.overflow).toBe(true)
  })
})
