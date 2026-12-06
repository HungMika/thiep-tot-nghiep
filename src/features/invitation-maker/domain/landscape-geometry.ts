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

  return {
    width,
    height,
    requestedSlantDeg,
    edgeSlantDeg,
    maxSafeSlantDeg: maxSafeSlant,
    edgeTopX,
    edgeBottomX,
    photoPolygon,
    infoPolygon,
  }
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
