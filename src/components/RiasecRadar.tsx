import type { Lang, RiasecKey } from "../types/career.ts";
import { hollandCode } from "../utils/education.ts";
import { RIASEC_KEYS } from "../engine/aiEngine.ts";

export interface RadarSeries {
  label: string;
  color: string;
  fillOpacity: number;
  dashed?: boolean;
  values: Record<RiasecKey, number>;
}

interface RiasecRadarProps {
  series: RadarSeries[];
  lang: Lang;
  id?: string;
}

const LABELS_EN: Record<RiasecKey, string> = { R: "R", I: "I", A: "A", S: "S", E: "E", C: "C" };
const LABELS_TC: Record<RiasecKey, string> = {
  R: "實務 R",
  I: "研究 I",
  A: "藝術 A",
  S: "社會 S",
  E: "企業 E",
  C: "常規 C",
};

export function RiasecRadar({ series, lang, id }: RiasecRadarProps) {
  const cx = 140;
  const cy = 135;
  const radius = 92;
  const labels = lang === "tc" ? LABELS_TC : LABELS_EN;

  const pt = (idx: number, pct: number, label = false): [number, number] => {
    const ang = -Math.PI / 2 + (idx * 2 * Math.PI) / 6;
    // Axis labels need their own radius beyond the 100-point polygon.
    const r = radius * (label ? 1.28 : Math.max(0, Math.min(100, pct)) / 100);
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };

  return (
    <svg
      id={id}
      className="radar-svg"
      viewBox="0 0 280 270"
      role="img"
      aria-label={hollandCode[lang] + (lang === "tc" ? "雷達圖" : " radar chart")}
    >
      {[25, 50, 75, 100].map((ring) => {
        const pts = RIASEC_KEYS.map((_, i) =>
          pt(i, ring)
            .map((n) => n.toFixed(1))
            .join(",")
        ).join(" ");
        return (
          <polygon
            key={ring}
            points={pts}
            fill="none"
            stroke="var(--border-subtle)"
            strokeWidth={1}
          />
        );
      })}

      {RIASEC_KEYS.map((k, i) => {
        const [x2, y2] = pt(i, 100);
        const [lx, ly] = pt(i, 100, true);
        return (
          <g key={k}>
            <line
              x1={cx}
              y1={cy}
              x2={x2.toFixed(1)}
              y2={y2.toFixed(1)}
              stroke="var(--border-subtle)"
              strokeWidth={1}
            />
            <text
              x={lx.toFixed(1)}
              y={(ly + 4).toFixed(1)}
              textAnchor="middle"
              fontSize={11}
              fontWeight={700}
              fill="var(--text-primary)"
            >
              {labels[k]}
            </text>
          </g>
        );
      })}

      {series.map((ds) => {
        const pts = RIASEC_KEYS.map((k, i) =>
          pt(i, ds.values[k] ?? 50)
            .map((n) => n.toFixed(1))
            .join(",")
        ).join(" ");
        return (
          <polygon
            key={ds.label}
            points={pts}
            fill={ds.color}
            fillOpacity={ds.fillOpacity}
            stroke={ds.color}
            strokeWidth={ds.dashed ? 2 : 2.2}
            strokeDasharray={ds.dashed ? "5 4" : undefined}
          />
        );
      })}
    </svg>
  );
}
