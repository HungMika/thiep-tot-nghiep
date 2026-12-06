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

    expect(geometry.curveDepth).toBe(94)
    expect(geometry.width - geometry.maxControlX - 12).toBe(164)
  })

  it("normalizes the clipping path to object-bounding-box coordinates", () => {
    const geometry = curveGeometry({ curveDepth: 75, width: 540, height: 540 })

    expect(geometry.photoClipPath).toBe("M 0 0 H 0.5 C 0.6388888888888888 0.2777777777777778 0.6388888888888888 0.7222222222222222 0.5 1 H 0 Z")
  })
})
