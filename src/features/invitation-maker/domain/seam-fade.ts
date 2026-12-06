type SeamGradientInput = {
  gradientAngleDeg: number;
  seamPosition: number;
  softness: number;
  designWidth: number;
};

/** Ảnh đục đến (seam − softness), trong suốt đúng tại seam. */
export function gradientSeamMask({
  gradientAngleDeg,
  seamPosition,
  softness,
  designWidth,
}: SeamGradientInput): string {
  const soft = Number.isFinite(softness) ? Math.max(0, softness) : 0;
  const toCqw = (value: number) => `${(value / designWidth) * 100}cqw`;
  return `linear-gradient(${gradientAngleDeg}deg, #000 ${toCqw(seamPosition - soft)}, transparent ${toCqw(seamPosition)})`;
}

/** Góc và vị trí gradient vuông góc với cạnh nghiêng của landscape-split. */
export function landscapeSeamGradient(
  geometry: { edgeTopX: number; edgeBottomX: number; edgeSlantDeg: number },
  width: number,
  height: number,
): { gradientAngleDeg: number; seamPosition: number } {
  const gradientAngleDeg = 90 + geometry.edgeSlantDeg;
  const angle = (gradientAngleDeg * Math.PI) / 180;
  const theta = (geometry.edgeSlantDeg * Math.PI) / 180;
  const length =
    Math.abs(width * Math.sin(angle)) + Math.abs(height * Math.cos(angle));
  const seamMidX = (geometry.edgeTopX + geometry.edgeBottomX) / 2;
  return {
    gradientAngleDeg,
    seamPosition: length / 2 + (seamMidX - width / 2) * Math.cos(theta),
  };
}

/** Đường cong seam kéo dài thêm 64 đơn vị hai đầu để lớp mờ phủ kín mép thiệp. */
export function curveSeamFadePath(
  geometry: { midpointX: number; controlX: number; height: number },
  pad = 64,
): string {
  const upperY = geometry.height * (150 / 540);
  const lowerY = geometry.height * (390 / 540);
  const { midpointX, controlX, height } = geometry;
  return `M ${midpointX} ${-pad} L ${midpointX} 0 C ${controlX} ${upperY} ${controlX} ${lowerY} ${midpointX} ${height} L ${midpointX} ${height + pad}`;
}

/** Các nét chồng nhau, nét i có opacity 1/(N−i) nên độ đục tổng cộng giảm tuyến tính. */
export function seamFadeStrokes(
  softness: number,
): { width: number; opacity: number }[] {
  if (!Number.isFinite(softness) || softness <= 0) return [];
  const steps = Math.min(32, Math.max(8, Math.ceil(softness / 1.5)));
  return Array.from({ length: steps }, (_, index) => ({
    width: 2 * softness * (1 - index / steps),
    opacity: 1 / (steps - index),
  }));
}
