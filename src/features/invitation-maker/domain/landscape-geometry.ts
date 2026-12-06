export type LandscapeGeometryInput = {
  edgeSlantDeg: number
  edgePositionPercent: number
  width: number
  height: number
}

export type LandscapeGeometry = {
  width: number
  height: number
  requestedSlantDeg: number
  edgeSlantDeg: number
  maxSafeSlantDeg: number
  edgeTopX: number
  edgeBottomX: number
  gradientAngleDeg: number
  gradientLength: number
  seamGradientPosition: number
  photoPolygon: readonly [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }, { x: number; y: number }]
  infoPolygon: readonly [{ x: number; y: number }, { x: number; y: number }, { x: number; y: number }, { x: number; y: number }]
}

const INFO_MIN_WIDTH_RATIO = 0.32
const INFO_GAP = 32

export function landscapeGeometry(input: LandscapeGeometryInput): LandscapeGeometry {
  const width = clampFinite(input.width, 1, 1, Number.MAX_SAFE_INTEGER)
  const height = clampFinite(input.height, 1, 1, Number.MAX_SAFE_INTEGER)
  const requestedSlantDeg = clampFinite(input.edgeSlantDeg, 10, 0, 20)
  const edgePositionPercent = clampFinite(input.edgePositionPercent, 47, 35, 60)
  const edgeBottomX = (width * edgePositionPercent) / 100
  const maxTopX = width - width * INFO_MIN_WIDTH_RATIO - INFO_GAP
  const maxRise = Math.max(0, maxTopX - edgeBottomX)
  const maxSafeSlant = (Math.atan(maxRise / height) * 180) / Math.PI
  const edgeSlantDeg = Math.min(requestedSlantDeg, maxSafeSlant)
  const edgeTopX = Math.min(edgeBottomX + height * Math.tan((edgeSlantDeg * Math.PI) / 180), maxTopX)
  const photoPolygon: LandscapeGeometry["photoPolygon"] = [
    { x: 0, y: 0 },
    { x: edgeTopX, y: 0 },
    { x: edgeBottomX, y: height },
    { x: 0, y: height },
  ]
  const infoPolygon: LandscapeGeometry["infoPolygon"] = [
    { x: edgeTopX, y: 0 },
    { x: width, y: 0 },
    { x: width, y: height },
    { x: edgeBottomX, y: height },
  ]

  const theta = (edgeSlantDeg * Math.PI) / 180
  const gradientAngleDeg = 90 + edgeSlantDeg
  const aRad = (gradientAngleDeg * Math.PI) / 180
  const gradientLength = Math.abs(width * Math.sin(aRad)) + Math.abs(height * Math.cos(aRad))
  const seamMidX = (edgeTopX + edgeBottomX) / 2
  const seamGradientPosition = gradientLength / 2 + (seamMidX - width / 2) * Math.cos(theta)

  return {
    width,
    height,
    requestedSlantDeg,
    edgeSlantDeg,
    maxSafeSlantDeg: maxSafeSlant,
    edgeTopX,
    edgeBottomX,
    gradientAngleDeg,
    gradientLength,
    seamGradientPosition,
    photoPolygon,
    infoPolygon,
  }
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
