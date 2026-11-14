import type { PlantArt as Art } from "@/domain/greenhouse";

/**
 * Parametric illustration of an aroid/hoya at one of 5 growth stages.
 * Stage 0 (Propagation) is a rooted cutting in a glass jar.
 * Pure SVG, no client JS. Motion is a slow sway that reduced-motion turns off.
 */

function leafPath(shape: Art["shape"], w: number, h: number) {
  if (shape === "heart")
    return `M0 ${-0.1 * h} C ${-0.3 * w} ${0.06 * h} ${-1.05 * w} ${-0.02 * h} ${-0.9 * w} ${-0.45 * h} C ${-0.72 * w} ${-0.82 * h} ${-0.25 * w} ${-0.96 * h} 0 ${-h} C ${0.25 * w} ${-0.96 * h} ${0.72 * w} ${-0.82 * h} ${0.9 * w} ${-0.45 * h} C ${1.05 * w} ${-0.02 * h} ${0.3 * w} ${0.06 * h} 0 ${-0.1 * h} Z`;
  if (shape === "lance")
    return `M0 0 C ${-1.05 * w} ${-0.18 * h} ${-0.85 * w} ${-0.72 * h} 0 ${-h} C ${0.85 * w} ${-0.72 * h} ${1.05 * w} ${-0.18 * h} 0 0 Z`;
  if (shape === "tear")
    return `M0 0 C ${-1.25 * w} ${-0.02 * h} ${-1.05 * w} ${-0.6 * h} 0 ${-h} C ${1.05 * w} ${-0.6 * h} ${1.25 * w} ${-0.02 * h} 0 0 Z`;
  if (shape === "strap")
    return `M0 0 C ${-0.95 * w} ${-0.06 * h} ${-1.05 * w} ${-0.55 * h} ${-0.5 * w} ${-0.9 * h} Q 0 ${-1.04 * h} ${0.5 * w} ${-0.9 * h} C ${1.05 * w} ${-0.55 * h} ${0.95 * w} ${-0.06 * h} 0 0 Z`;
  return `M0 0 C ${-1.1 * w} ${-0.15 * h} ${-1.1 * w} ${-0.85 * h} 0 ${-h} C ${1.1 * w} ${-0.85 * h} ${1.1 * w} ${-0.15 * h} 0 0 Z`;
}

/** Venation develops with age: a cutting shows only a midrib; mature leaves show the full pattern. */
function veins(shape: Art["shape"], w: number, h: number, stage: number) {
  const top = shape === "heart" ? -0.1 * h : 0;
  const lines = [`M0 ${top} L0 ${-0.93 * h}`];
  if (stage === 0) return lines.join(" ");
  if (shape === "strap") {
    // corrugated ribs
    const n = stage >= 3 ? 9 : stage === 2 ? 6 : 4;
    for (let i = 1; i <= n; i++) {
      const y = -(i / (n + 1)) * 0.9 * h;
      lines.push(`M${-w} ${y - 0.03 * h} Q 0 ${y + 0.035 * h} ${w} ${y - 0.03 * h}`);
    }
    return lines.join(" ");
  }
  const all = shape === "heart" ? [0.22, 0.45, 0.66] : shape === "lance" ? [0.3, 0.58] : [0.35, 0.6];
  const pairs = stage === 1 ? all.slice(0, 1) : all;
  for (const p of pairs) {
    const y = -p * h;
    const reach = shape === "heart" ? 0.75 : 0.62;
    lines.push(`M0 ${y} Q ${-0.4 * w} ${y - 0.1 * h} ${-reach * w} ${y - 0.22 * h}`);
    lines.push(`M0 ${y} Q ${0.4 * w} ${y - 0.1 * h} ${reach * w} ${y - 0.22 * h}`);
  }
  if (shape === "heart" && stage >= 2) {
    lines.push(`M0 ${top} Q ${-0.6 * w} ${-0.05 * h} ${-0.82 * w} ${-0.42 * h}`);
    lines.push(`M0 ${top} Q ${0.6 * w} ${-0.05 * h} ${0.82 * w} ${-0.42 * h}`);
  }
  if (stage >= 4 && shape !== "lance") {
    // collective vein near the margin on specimen leaves
    lines.push(`M${-0.3 * w} ${-0.16 * h} Q ${-0.92 * w} ${-0.5 * h} ${-0.12 * w} ${-0.93 * h}`);
    lines.push(`M${0.3 * w} ${-0.16 * h} Q ${0.92 * w} ${-0.5 * h} ${0.12 * w} ${-0.93 * h}`);
  }
  return lines.join(" ");
}

const STAGE_LEAVES = [1, 2, 3, 5, 7];
const STAGE_SCALE = [0.55, 0.66, 0.78, 0.9, 1];
const UPRIGHT_ANGLES = [-6, 28, -32, 52, -54, 12, -20];
const UPRIGHT_HEIGHTS = [1, 0.82, 0.78, 0.62, 0.6, 0.95, 0.9];

export function PlantArt({
  art,
  stage,
  id,
  size = 140,
  className,
  title,
  potColor = "#b9714f",
}: {
  art: Art;
  stage: number;
  id: string;
  size?: number;
  className?: string;
  title?: string;
  potColor?: string;
}) {
  const s = Math.max(0, Math.min(4, stage));
  const gid = `leaf-${id}`;
  const W = 120;
  const H = 140;
  const baseX = 60;
  const pendant = art.habit === "pendant" && s >= 2;
  const lift = pendant ? 38 : 0; // pendant plants sit on a tall stand so leaves can hang
  const baseY = (s === 0 ? 92 : 98) - lift;
  const leafH = 52 * STAGE_SCALE[s];
  const leafW = (leafH / art.aspect) * (art.shape === "heart" || art.shape === "tear" ? 0.78 : art.shape === "lance" || art.shape === "strap" ? 0.72 : 0.62);
  const n = STAGE_LEAVES[s];
  const stemLen = (s === 0 ? 18 : 30) * (0.7 + 0.3 * STAGE_SCALE[s]);

  const leaves = Array.from({ length: n }, (_, i) => {
    let angle = UPRIGHT_ANGLES[i];
    let len = stemLen * UPRIGHT_HEIGHTS[i];
    let x = baseX;
    let y = baseY;
    if (art.habit === "crawling") {
      angle = [-48, 46, -70, 68, -20, 22, -86][i];
      len = stemLen * [0.6, 0.55, 0.45, 0.42, 0.8, 0.75, 0.35][i];
    }
    if (art.habit === "pendant" && s >= 2) {
      // mature pendant leaves arch up from the crown and hang down past the pot
      const side = i % 2 === 0 ? -1 : 1;
      const spread = 10 + Math.floor(i / 2) * 13 + (i === 0 ? 0 : 4);
      angle = side * (178 - Math.floor(i / 2) * 9) + (i === 0 ? 0 : 0);
      x = baseX;
      y = baseY - 30 - (i % 3) * 5;
      len = 0;
      const tipX0 = baseX + side * spread;
      const tipY0 = y - 6;
      return { angle, tipX: tipX0, tipY: tipY0, ctrlX: baseX + side * spread * 0.5, ctrlY: y - 26, x: baseX, y: baseY, leafScale: 1 - i * 0.05 };
    }
    if (art.habit === "vine" && s > 0) {
      // trailing: half the leaves hang over the pot rim
      const trailing = i % 2 === 1;
      if (trailing) {
        const side = i % 4 === 1 ? -1 : 1;
        x = baseX + side * 26;
        y = baseY + 8 + i * 4;
        angle = side * (150 - i * 6);
        len = 6;
      } else {
        angle = [-14, 0, 30, 0, -40, 0, 18][i];
        len = stemLen * [0.9, 0, 0.7, 0, 0.6, 0, 1][i];
      }
    }
    const rad = (angle * Math.PI) / 180;
    const tipX = x + Math.sin(rad) * len;
    const tipY = y - Math.cos(rad) * len;
    const ctrlX = x + Math.sin(rad) * len * 0.3;
    const ctrlY = y - len * 0.65;
    const leafScale = art.habit === "vine" && x !== baseX ? 0.8 : 1 - i * 0.04;
    return { angle, tipX, tipY, ctrlX, ctrlY, x, y, leafScale };
  });

  const sheen = art.sheen === "velvet" ? 0.08 : art.sheen === "satin" ? 0.18 : 0.3;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      width={size}
      height={(size * H) / W}
      className={className}
      role="img"
      aria-label={title ?? "Plant illustration"}
    >
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={art.leaf} />
          <stop offset="100%" stopColor={art.leafDark} />
        </linearGradient>
        <linearGradient id={`${gid}-sheen`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" stopOpacity={sheen} />
          <stop offset="60%" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
        <linearGradient id={`${gid}-glass`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#cfe0dc" stopOpacity="0.55" />
          <stop offset="50%" stopColor="#eef6f4" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#cfe0dc" stopOpacity="0.55" />
        </linearGradient>
      </defs>

      {/* soft ground shadow */}
      <ellipse cx={60} cy={130} rx={34} ry={4} fill="currentColor" opacity={0.08} />

      <g className="notia-sway">
        {leaves.map((l, i) => (
          <g key={i}>
            <path d={`M${l.x} ${l.y} Q ${l.ctrlX} ${l.ctrlY} ${l.tipX} ${l.tipY}`} stroke={art.leafDark} strokeWidth={1.6} fill="none" strokeLinecap="round" />
            <g transform={`translate(${l.tipX} ${l.tipY}) rotate(${l.angle * 0.8}) scale(${l.leafScale})`}>
              <clipPath id={`${gid}-clip-${i}`}>
                <path d={leafPath(art.shape, leafW, leafH)} />
              </clipPath>
              <path d={leafPath(art.shape, leafW, leafH)} fill={`url(#${gid})`} />
              <path clipPath={`url(#${gid}-clip-${i})`} d={veins(art.shape, leafW, leafH, s)} stroke={art.vein} strokeWidth={(art.shape === "heart" ? 0.9 : 0.6) * (0.7 + 0.3 * STAGE_SCALE[s])} fill="none" strokeLinecap="round" opacity={0.8} />
              <path d={leafPath(art.shape, leafW, leafH)} fill={`url(#${gid}-sheen)`} />
            </g>
          </g>
        ))}
      </g>

      {s === 0 ? (
        <g>
          {/* propagation jar with water and roots */}
          <rect x={44} y={88} width={32} height={40} rx={6} fill={`url(#${gid}-glass)`} stroke="#9fb7b1" strokeOpacity={0.6} />
          <rect x={46} y={100} width={28} height={26} rx={4} fill="#bcd6d0" opacity={0.35} />
          <path d="M60 94 q -4 12 -8 22 M60 94 q 3 14 6 24 M60 96 q 0 10 1 18" stroke="#efe9da" strokeWidth={1.2} fill="none" strokeLinecap="round" />
        </g>
      ) : (
        <g>
          {pendant && (
            <g>
              <rect x={57} y={90} width={6} height={40} fill="#2a2a26" />
              <path d="M44 131 L76 131 L70 124 L50 124 Z" fill="#2a2a26" />
              <rect x={40} y={87} width={40} height={4} rx={1.5} fill="#2a2a26" />
            </g>
          )}
          <g transform={`translate(${pendant ? 12 : 0} ${pendant ? -25 : 0}) scale(${pendant ? 0.8 : 1} ${pendant ? 0.86 : 1})`}>
            <path d={`M36 98 L84 98 L79 128 Q78 131 75 131 L45 131 Q42 131 41 128 Z`} fill={potColor} />
            <rect x={33} y={94} width={54} height={7} rx={2.5} fill={potColor} />
            <rect x={33} y={94} width={54} height={2.5} rx={1.2} fill="#ffffff" opacity={0.18} />
            <ellipse cx={60} cy={96.5} rx={23} ry={2.2} fill="#3d3127" opacity={0.55} />
          </g>
        </g>
      )}
    </svg>
  );
}
