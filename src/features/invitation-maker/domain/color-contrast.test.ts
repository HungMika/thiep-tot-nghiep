import { describe, expect, it } from "vitest"
import { getContrastRatio, isLightColor, parseHexColor } from "./color-contrast"

describe("color contrast", () => {
  it("parses only six-digit hex colors with an optional leading hash", () => {
    expect(parseHexColor("#ffffff")).toEqual([255, 255, 255])
    expect(parseHexColor("000000")).toEqual([0, 0, 0])
    expect(parseHexColor("#fff")).toBeNull()
    expect(parseHexColor("#gg0000")).toBeNull()
    expect(parseHexColor("red")).toBeNull()
  })

  it("calculates strict contrast and lightness", () => {
    expect(getContrastRatio("#ffffff", "#000000")).toBeCloseTo(21)
    expect(isLightColor("#ffffff")).toBe(true)
    expect(isLightColor("#000000")).toBe(false)
    expect(() => getContrastRatio("#fff", "#000000")).toThrow(TypeError)
  })
})
