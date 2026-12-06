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
})
