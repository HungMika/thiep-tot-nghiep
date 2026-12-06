export type CurveGeometryInput = {
  curveDepth: number
  width: number
  height: number
}

export type CurveGeometry = {
  width: number
  height: number
  curveDepth: number
  maxDepth: number
  midpointX: number
  controlX: number
  maxControlX: number
  infoLeft: number
  infoWidth: number
  photoPath: string
  seamPath: string
  seamFadePath: string
  photoClipPath: string
}

const INFO_WIDTH = 164
const SAFE_GAP = 12

export function curveGeometry(input: CurveGeometryInput): CurveGeometry {
  const width = finiteAtLeastOne(input.width)
  const height = finiteAtLeastOne(input.height)
  const midpointX = width / 2
  const maxDepth = Math.max(0, width - midpointX - INFO_WIDTH - SAFE_GAP * 2)
  const curveDepth = clampFinite(input.curveDepth, 75, 0, Math.min(120, maxDepth))
  const controlX = midpointX + curveDepth
  const upperControlY = height * (150 / 540)
  const lowerControlY = height * (390 / 540)
  const infoRight = width - SAFE_GAP
  const infoLeft = Math.max(infoRight - INFO_WIDTH, controlX + SAFE_GAP)
  const infoWidth = infoRight - infoLeft
  const photoPath = `M 0 0 H ${midpointX} C ${controlX} ${upperControlY} ${controlX} ${lowerControlY} ${midpointX} ${height} H 0 Z`
  const seamPath = `M ${midpointX} 0 C ${controlX} ${upperControlY} ${controlX} ${lowerControlY} ${midpointX} ${height}`
  const seamFadePath = `M ${midpointX} -64 L ${midpointX} 0 C ${controlX} ${upperControlY} ${controlX} ${lowerControlY} ${midpointX} ${height} L ${midpointX} ${height + 64}`
  const photoClipPath = `M 0 0 H ${midpointX / width} C ${controlX / width} ${upperControlY / height} ${controlX / width} ${lowerControlY / height} ${midpointX / width} 1 H 0 Z`

  return {
    width,
    height,
    curveDepth,
    maxDepth,
    midpointX,
    controlX,
    maxControlX: midpointX + maxDepth,
    infoLeft,
    infoWidth,
    photoPath,
    seamPath,
    seamFadePath,
    photoClipPath,
  }
}

function finiteAtLeastOne(value: number): number {
  return Number.isFinite(value) ? Math.max(1, value) : 1
}

function clampFinite(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, value))
}
