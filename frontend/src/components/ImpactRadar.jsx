// ─────────────────────────────────────────────────────────────────
//  components/ImpactRadar.jsx  –  SVG radar / spider chart
// ─────────────────────────────────────────────────────────────────
import React from "react";

const AXES = [
  { label:"WEIGHT",      key:"weight",         max:10  },
  { label:"PROBABILITY", key:"probability_0_5",max:5   },
  { label:"IMPACT",      key:"impact_score",   max:5   },
  { label:"RISK SCORE",  key:"risk_score",     max:10  },
  { label:"CONFIDENCE",  key:"confidence",     max:1   },
];

function toXY(angle, r, cx, cy) {
  return [cx + r * Math.cos(angle - Math.PI / 2), cy + r * Math.sin(angle - Math.PI / 2)];
}

export default function ImpactRadar({ threats = [], size = 260 }) {
  const cx   = size / 2;
  const cy   = size / 2;
  const maxR = size * 0.36;
  const n    = AXES.length;
  const step = (2 * Math.PI) / n;

  // Draw up to 3 threats overlaid
  const colors = ["#00d4ff", "#ff2d55", "#30d158"];

  const getValue = (t, axis) => {
    const ml = t.ml_prediction || {};
    const raw = axis.key === "risk_score"     ? ml.risk_score         :
                axis.key === "probability_0_5"? ml.probability_score_0_5 :
                axis.key === "impact_score"   ? ml.impact_score_1_5   :
                axis.key === "confidence"     ? ml.confidence          :
                t[axis.key];
    return Math.min(1, (parseFloat(raw) || 0) / axis.max);
  };

  const rings = [0.2, 0.4, 0.6, 0.8, 1.0];

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {/* Rings */}
      {rings.map(r => {
        const pts = AXES.map((_, i) => toXY(step * i, maxR * r, cx, cy));
        const d   = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + "Z";
        return <path key={r} d={d} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />;
      })}

      {/* Axes */}
      {AXES.map((_, i) => {
        const [x, y] = toXY(step * i, maxR, cx, cy);
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="rgba(255,255,255,0.1)" strokeWidth="1" />;
      })}

      {/* Axis labels */}
      {AXES.map((ax, i) => {
        const [x, y] = toXY(step * i, maxR + 20, cx, cy);
        return (
          <text key={i} x={x} y={y} textAnchor="middle" dominantBaseline="middle"
            style={{ fontFamily:"'Share Tech Mono',monospace", fontSize:9, fill:"rgba(160,200,232,0.7)" }}>
            {ax.label}
          </text>
        );
      })}

      {/* Threat polygons */}
      {threats.slice(0, 3).map((t, ti) => {
        const pts = AXES.map((ax, i) => toXY(step * i, maxR * getValue(t, ax), cx, cy));
        const d   = pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ") + "Z";
        const c   = colors[ti];
        return (
          <g key={ti}>
            <path d={d} fill={c + "22"} stroke={c} strokeWidth="1.5" />
            {pts.map((p, i) => <circle key={i} cx={p[0]} cy={p[1]} r={3} fill={c} />)}
          </g>
        );
      })}

      {/* Center dot */}
      <circle cx={cx} cy={cy} r={3} fill="rgba(255,255,255,0.2)" />
    </svg>
  );
}
