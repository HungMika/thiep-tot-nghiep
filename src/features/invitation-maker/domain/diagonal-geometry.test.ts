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
    expect(geometry.seamYRight).toBe(0)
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
})
