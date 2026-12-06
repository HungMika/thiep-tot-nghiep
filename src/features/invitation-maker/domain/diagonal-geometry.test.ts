import { describe, expect, it } from "vitest"
import { diagonalGeometry } from "./diagonal-geometry"

describe("diagonalGeometry", () => {
  it("drops by one card width at 45 degrees", () => {
    const geometry = diagonalGeometry({
      angleDeg: 45,
      seamPosition: 400,
      direction: "right",
      width: 420,
      height: 630,
    })

    expect(geometry.seamYLeft - geometry.seamYRight).toBeCloseTo(420)
  })

  it("mirrors both directions across the card's vertical center", () => {
    const right = diagonalGeometry({ angleDeg: 27, seamPosition: 403, direction: "right", width: 420, height: 630 })
    const left = diagonalGeometry({ angleDeg: 27, seamPosition: 403, direction: "left", width: 420, height: 630 })

    expect(left.seamYLeft).toBeCloseTo(right.seamYRight)
    expect(left.seamYRight).toBeCloseTo(right.seamYLeft)
    const sortPoints = (points: readonly { x: number; y: number }[]) =>
      [...points].sort((first, second) => first.x - second.x || first.y - second.y)
    expect(sortPoints(left.photoPolygon.map(({ x, y }) => ({ x: 420 - x, y })))).toEqual(sortPoints(right.photoPolygon))
  })

  it("degenerates to a horizontal seam at zero degrees", () => {
    const geometry = diagonalGeometry({ angleDeg: 0, seamPosition: 250, direction: "left", width: 420, height: 630 })

    expect(geometry.seamYLeft).toBe(250)
    expect(geometry.seamYRight).toBe(250)
    expect(geometry.gradientAngleDeg).toBe(180)
  })

  it("clamps angle, seam position, and invalid dimensions", () => {
    const geometry = diagonalGeometry({
      angleDeg: 90,
      seamPosition: 900,
      direction: "right",
      width: 0,
      height: 0,
    })

    expect(geometry.angleDeg).toBe(45)
    expect(geometry.width).toBe(1)
    expect(geometry.height).toBe(1)
    expect(geometry.seamYLeft).toBe(1)
    expect(geometry.seamYRight).toBeCloseTo(0)
  })

  it("uses the specified perpendicular gradient angle and seam-position formula", () => {
    const geometry = diagonalGeometry({ angleDeg: 27, seamPosition: 403, direction: "right", width: 420, height: 630 })
    const theta = (geometry.gradientAngleDeg * Math.PI) / 180
    const expectedLength = Math.abs(420 * Math.sin(theta)) + Math.abs(630 * Math.cos(theta))
    const seamMidY = (geometry.seamYLeft + geometry.seamYRight) / 2

    expect(geometry.gradientAngleDeg).toBe(153)
    expect(geometry.gradientLength).toBeCloseTo(expectedLength)
    expect(geometry.seamGradientPosition).toBeCloseTo(
      expectedLength / 2 + (seamMidY - 315) * -Math.cos(theta)
    )
  })

  it("clamps the angle so the header stays above the seam", () => {
    const headerBottomY = 150
    const geometry = diagonalGeometry({
      angleDeg: 45,
      seamPosition: 630 * 0.48,
      direction: "right",
      width: 420,
      height: 630,
      headerBottomY,
    })

    expect(geometry.requestedAngleDeg).toBe(45)
    expect(geometry.angleDeg).toBeLessThan(45)
    expect(geometry.angleDeg).toBeCloseTo(geometry.maxSafeAngleDeg)
    const seamAtHeaderEdge = geometry.seamYLeft - geometry.seamYRight === 0
      ? geometry.seamYLeft
      : geometry.seamYLeft + (geometry.seamYRight - geometry.seamYLeft) * 0.64
    expect(seamAtHeaderEdge).toBeGreaterThanOrEqual(headerBottomY + 8 - 1e-9)
    expect(geometry.seamYLeft).toBeCloseTo(630 * 0.48)
  })

  it("preserves the old behavior when the new content limits are omitted", () => {
    const requested = diagonalGeometry({ angleDeg: 31, seamPosition: 388, direction: "left", width: 420, height: 630 })
    const withLimits = diagonalGeometry({
      angleDeg: 31,
      seamPosition: 388,
      direction: "left",
      width: 420,
      height: 630,
      headerBottomY: 0,
      infoMinHeight: 0,
    })

    expect(requested.angleDeg).toBe(31)
    expect(requested.seamYLeft).toBeCloseTo(388 - 420 * Math.tan((31 * Math.PI) / 180))
    expect(withLimits.angleDeg).toBeCloseTo(requested.angleDeg)
    expect(withLimits.seamYLeft).toBeCloseTo(requested.seamYLeft)
    expect(withLimits.seamYRight).toBeCloseTo(requested.seamYRight)
  })

  it("keeps left and right mirrored after clamping", () => {
    const limits = { angleDeg: 45, seamPosition: 630 * 0.48, width: 420, height: 630, headerBottomY: 150 }
    const right = diagonalGeometry({ ...limits, direction: "right" })
    const left = diagonalGeometry({ ...limits, direction: "left" })

    expect(left.angleDeg).toBeCloseTo(right.angleDeg)
    expect(left.seamYLeft).toBeCloseTo(right.seamYRight)
    expect(left.seamYRight).toBeCloseTo(right.seamYLeft)
  })
})
