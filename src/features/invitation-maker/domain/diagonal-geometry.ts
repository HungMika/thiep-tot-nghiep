export type DiagonalDirection = "right" | "left"

export type DiagonalPoint = { x: number; y: number }

export type DiagonalGeometryInput = {
  angleDeg: number
  seamPosition: number
  direction: DiagonalDirection
  width: number
  height: number
}

export type DiagonalGeometry = {
  width: number
  height: number
  angleDeg: number
  direction: DiagonalDirection
  photoPolygon: readonly [DiagonalPoint, DiagonalPoint, DiagonalPoint, DiagonalPoint]
  infoPolygon: readonly [DiagonalPoint, DiagonalPoint, DiagonalPoint, DiagonalPoint]
  gradientAngleDeg: number
  gradientLength: number
  seamGradientPosition: number
  seamMinY: number
  seamMaxY: number
  seamYLeft: number
  seamYRight: number
}

const MAX_DIAGONAL_ANGLE = 45

export function diagonalGeometry(input: DiagonalGeometryInput): DiagonalGeometry {
  const width = clampFinite(input.width, 1, 1, Number.MAX_SAFE_INTEGER)
  const height = clampFinite(input.height, 1, 1, Number.MAX_SAFE_INTEGER)
  const angleDeg = clampFinite(input.angleDeg, 0, 0, MAX_DIAGONAL_ANGLE)
  const seamPosition = clampFinite(input.seamPosition, height * 0.64, 0, height)
  const direction: DiagonalDirection = input.direction === "left" ? "left" : "right"
  const angle = (angleDeg * Math.PI) / 180
  const drop = width * Math.tan(angle)
  const seamYLeft = direction === "right" ? seamPosition : seamPosition - drop
  const seamYRight = direction === "right" ? seamPosition - drop : seamPosition
  const photoPolygon: DiagonalGeometry["photoPolygon"] = [
    { x: 0, y: 0 },
    { x: width, y: 0 },
    { x: width, y: seamYRight },
    { x: 0, y: seamYLeft },
  ]
  const infoPolygon: DiagonalGeometry["infoPolygon"] = [
    { x: 0, y: seamYLeft },
    { x: width, y: seamYRight },
    { x: width, y: height },
    { x: 0, y: height },
  ]
  const gradientAngleDeg = direction === "right" ? 180 - angleDeg : 180 + angleDeg
  const theta = (gradientAngleDeg * Math.PI) / 180
  const gradientLength = Math.abs(width * Math.sin(theta)) + Math.abs(height * Math.cos(theta))
  const seamMidY = (seamYLeft + seamYRight) / 2
  const seamGradientPosition = gradientLength / 2 + (seamMidY - height / 2) * -Math.cos(theta)

  return {
    width,
    height,
    angleDeg,
    direction,
    photoPolygon,
    infoPolygon,
    gradientAngleDeg,
    gradientLength,
    seamGradientPosition,
    seamMinY: Math.min(seamYLeft, seamYRight),
    seamMaxY: Math.max(seamYLeft, seamYRight),
    seamYLeft,
    seamYRight,
  }
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
