export type DiagonalDirection = "right" | "left"

export type DiagonalPoint = { x: number; y: number }

export type DiagonalGeometryInput = {
  angleDeg: number
  seamPosition: number
  direction: DiagonalDirection
  width: number
  height: number
  /** Bottom edge of the graduate header block, in design units. */
  headerBottomY?: number
  /** Height of the bottom-anchored information block, in design units. */
  infoMinHeight?: number
}

export type DiagonalGeometry = {
  width: number
  height: number
  angleDeg: number
  direction: DiagonalDirection
  requestedAngleDeg: number
  requestedSeamPosition: number
  maxSafeAngleDeg: number
  maxSafeSeamPosition: number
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
const HEADER_CLEARANCE = 8
const INFO_CLEARANCE = 12
const HEADER_FAR_EDGE = 0.64
const INFO_INNER_EDGE = 0.34
const INFO_BOTTOM_ANCHOR = 0.965

export function diagonalGeometry(input: DiagonalGeometryInput): DiagonalGeometry {
  const width = clampFinite(input.width, 1, 1, Number.MAX_SAFE_INTEGER)
  const height = clampFinite(input.height, 1, 1, Number.MAX_SAFE_INTEGER)
  const requestedAngleDeg = clampFinite(input.angleDeg, 0, 0, MAX_DIAGONAL_ANGLE)
  const requestedSeamPosition = clampFinite(input.seamPosition, height * 0.64, 0, height)
  const direction: DiagonalDirection = input.direction === "left" ? "left" : "right"

  const hasHeaderLimit = typeof input.headerBottomY === "number" && Number.isFinite(input.headerBottomY)
  const hasInfoLimit = typeof input.infoMinHeight === "number" && Number.isFinite(input.infoMinHeight)
  const headerBottomY = hasHeaderLimit ? input.headerBottomY as number : 0
  const infoTopY = hasInfoLimit ? height * INFO_BOTTOM_ANCHOR - (input.infoMinHeight as number) : height

  // Two content-safe limits are applied:
  //  - the seam may not rise above the header: it must stay at least 8 units below the header bottom
  //    at the header's far horizontal edge (64% of the card width from the seam's low side);
  //  - the bottom-anchored info block must stay at least 12 units below the seam at its inner edge
  //    (34% of the card width from the seam's low side). A high seam position is lowered rather than
  //    lowering the angle below the requested value; lowering the seam is then re-checked against the
  //    header limit so the effective angle is never above its safe maximum.
  let effectiveAngleDeg = requestedAngleDeg
  let maxSafeAngleDeg = MAX_DIAGONAL_ANGLE
  if (hasHeaderLimit) {
    maxSafeAngleDeg = safeAngleDeg(requestedSeamPosition - headerBottomY - HEADER_CLEARANCE, width * HEADER_FAR_EDGE)
    effectiveAngleDeg = Math.min(requestedAngleDeg, maxSafeAngleDeg)
  }

  let seamPosition = requestedSeamPosition
  let maxSafeSeamPosition = height
  if (hasInfoLimit) {
    maxSafeSeamPosition = clampFinite(
      infoTopY - INFO_CLEARANCE + INFO_INNER_EDGE * seamDrop(width, effectiveAngleDeg),
      height,
      0,
      height
    )
    seamPosition = Math.min(requestedSeamPosition, maxSafeSeamPosition)
  }

  if (hasHeaderLimit) {
    maxSafeAngleDeg = safeAngleDeg(seamPosition - headerBottomY - HEADER_CLEARANCE, width * HEADER_FAR_EDGE)
    effectiveAngleDeg = Math.min(effectiveAngleDeg, maxSafeAngleDeg)
  }
  if (hasInfoLimit) {
    maxSafeSeamPosition = clampFinite(
      infoTopY - INFO_CLEARANCE + INFO_INNER_EDGE * seamDrop(width, effectiveAngleDeg),
      height,
      0,
      height
    )
    seamPosition = Math.min(seamPosition, maxSafeSeamPosition)
  }

  const angle = (effectiveAngleDeg * Math.PI) / 180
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
  const gradientAngleDeg = direction === "right" ? 180 - effectiveAngleDeg : 180 + effectiveAngleDeg
  const theta = (gradientAngleDeg * Math.PI) / 180
  const gradientLength = Math.abs(width * Math.sin(theta)) + Math.abs(height * Math.cos(theta))
  const seamMidY = (seamYLeft + seamYRight) / 2
  const seamGradientPosition = gradientLength / 2 + (seamMidY - height / 2) * -Math.cos(theta)

  return {
    width,
    height,
    angleDeg: effectiveAngleDeg,
    direction,
    requestedAngleDeg,
    requestedSeamPosition,
    maxSafeAngleDeg,
    maxSafeSeamPosition,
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

function seamDrop(width: number, angleDeg: number): number {
  return width * Math.tan((angleDeg * Math.PI) / 180)
}

function safeAngleDeg(rise: number, run: number): number {
  if (!(run > 0) || !(rise > 0)) return 0
  return Math.min(MAX_DIAGONAL_ANGLE, (Math.atan(rise / run) * 180) / Math.PI)
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
