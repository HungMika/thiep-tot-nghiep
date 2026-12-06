import { describe, expect, it } from "vitest"
import { curveGeometry } from "./curve-geometry"

describe("curveGeometry", () => {
  it("matches the specified square-card path at the default depth", () => {
    const geometry = curveGeometry({ curveDepth: 75, width: 540, height: 540 })

    expect(geometry.photoPath).toBe("M 0 0 H 270 C 345 150 345 390 270 540 H 0 Z")
    expect(geometry.seamPath).toBe("M 270 0 C 345 150 345 390 270 540")
  })

  it("clamps the curve to preserve a 164-unit info region and safe gap", () => {
    const geometry = curveGeometry({ curveDepth: 120, width: 540, height: 540 })

    expect(geometry.curveDepth).toBe(82)
    expect(geometry.maxDepth).toBe(82)
    expect(geometry.infoWidth).toBeCloseTo(164)
  })

  it("normalizes the clipping path to object-bounding-box coordinates", () => {
    const geometry = curveGeometry({ curveDepth: 75, width: 540, height: 540 })

    const pathNumbers = geometry.photoClipPath.match(/-?\d+(?:\.\d+)?/gu)?.map(Number) ?? []
    const expectedNumbers = [0, 0, 0.5, 0.6388888888888888, 0.2777777777777778, 0.6388888888888888, 0.7222222222222222, 0.5, 1, 0]

    expect(pathNumbers).toHaveLength(expectedNumbers.length)
    pathNumbers.forEach((value, index) => expect(value).toBeCloseTo(expectedNumbers[index]))
  })

  it("extends the seam fade path beyond both card edges", () => {
    const geometry = curveGeometry({ curveDepth: 75, width: 540, height: 540 })

    expect(geometry.seamFadePath.startsWith("M 270 -64 L 270 0 C")).toBe(true)
    expect(geometry.seamFadePath.endsWith("L 270 604")).toBe(true)
  })
})
