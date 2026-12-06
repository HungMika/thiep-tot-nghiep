import { seamFadeStrokes } from "../domain/seam-fade";

export function SeamFade({
  pathD,
  softness,
}: {
  pathD: string;
  softness: number;
}) {
  const strokes = seamFadeStrokes(softness);
  if (strokes.length === 0) return null;

  return (
    <g aria-hidden="true">
      {strokes.map((stroke, index) => (
        <path
          key={index}
          d={pathD}
          style={{
            fill: "none",
            stroke: "var(--card-bg)",
            strokeWidth: stroke.width,
            strokeOpacity: stroke.opacity,
            strokeLinejoin: "round",
            strokeLinecap: "butt",
          }}
        />
      ))}
    </g>
  );
}
