import { describe, expect, it } from "vitest"
import { gradientSeamMask, seamFadeStrokeSteps } from "./seam-fade"

describe("gradientSeamMask", () => {
  it("fades from opaque before the seam to transparent at the seam", () => {
    const mask = gradientSeamMask({
      gradientAngleDeg: 100,
      seamPosition: 50,
      softness: 10,
      designWidth: 500,
    })

    expect(mask).toContain("100deg")
    expect(mask).toContain("#000 8cqw")
    expect(mask).toContain("transparent 10cqw")
  })

  it("treats non-finite softness as no softness", () => {
    const mask = gradientSeamMask({
      gradientAngleDeg: 90,
      seamPosition: 25,
      softness: Number.NaN,
      designWidth: 500,
    })

    expect(mask).toContain("#000 5cqw")
    expect(mask).toContain("transparent 5cqw")
  })
})

describe("seamFadeStrokeSteps", () => {
  it("returns no strokes for zero softness", () => {
    expect(seamFadeStrokeSteps(0)).toEqual([])
  })

  it("returns a bounded, strictly decreasing stack of strokes for 14", () => {
    const steps = seamFadeStrokeSteps(14)

    expect(steps.length).toBeGreaterThanOrEqual(8)
    expect(steps.length).toBeLessThanOrEqual(32)
    expect(steps[0].width).toBeCloseTo(28)
    steps.forEach((step, index) => {
      if (index > 0) expect(step.width).toBeLessThan(steps[index - 1].width)
    })
  })

  it("returns a bounded, strictly decreasing stack of strokes for 48", () => {
    const steps = seamFadeStrokeSteps(48)

    expect(steps.length).toBeGreaterThanOrEqual(8)
    expect(steps.length).toBeLessThanOrEqual(32)
    expect(steps[0].width).toBeCloseTo(96)
    steps.forEach((step, index) => {
      if (index > 0) expect(step.width).toBeLessThan(steps[index - 1].width)
    })
  })
})
