import { describe, expect, it } from "vitest"
import { landscapeGeometry } from "./landscape-geometry"

describe("landscapeGeometry", () => {
  it("matches the default slanted edge coordinates", () => {
    const geometry = landscapeGeometry({ edgeSlantDeg: 10, edgePositionPercent: 47, width: 630, height: 420 })

    expect(geometry.edgeBottomX).toBeCloseTo(296.1)
    expect(geometry.edgeTopX).toBeCloseTo(370.1, 0)
    expect(geometry.edgeSlantDeg).toBe(10)
  })

  it("preserves the minimum content width by clamping aggressive options", () => {
    const geometry = landscapeGeometry({ edgeSlantDeg: 20, edgePositionPercent: 60, width: 630, height: 420 })

    expect(geometry.edgeSlantDeg).toBeLessThan(20)
    expect(geometry.width - geometry.edgeTopX - 32).toBeGreaterThanOrEqual(630 * 0.32 - 1e-9)
  })

  it("reports the maximum safe slant for the current edge position", () => {
    const geometry = landscapeGeometry({ edgeSlantDeg: 20, edgePositionPercent: 60, width: 630, height: 420 })

    expect(geometry.maxSafeSlantDeg).toBeCloseTo(2.5, 1)
  })

  it("derives the perpendicular gradient used by the soft seam mask", () => {
    const geometry = landscapeGeometry({ edgeSlantDeg: 10, edgePositionPercent: 47, width: 630, height: 420 })
    const a = 100
    const aRad = (a * Math.PI) / 180
    const seamMidX = (geometry.edgeTopX + geometry.edgeBottomX) / 2

    expect(geometry.gradientAngleDeg).toBe(a)
    expect(geometry.gradientLength).toBeCloseTo(
      Math.abs(630 * Math.sin(aRad)) + Math.abs(420 * Math.cos(aRad)),
      6
    )
    expect(geometry.seamGradientPosition).toBeCloseTo(
      seamMidX * Math.sin(aRad) + (420 / 2) * -Math.cos(aRad),
      1
    )
  })
})
