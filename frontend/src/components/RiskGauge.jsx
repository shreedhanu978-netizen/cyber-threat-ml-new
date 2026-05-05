// ─────────────────────────────────────────────────────────────────
//  components/RiskGauge.jsx  –  Animated radial gauge 1-10
// ─────────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from "react";

const SOC_FONT = "'Orbitron', monospace";

export default function RiskGauge({ score = 0, level = "LOW", size = 160 }) {
  const canvasRef = useRef(null);
  const scoreN    = Math.min(10, Math.max(0, parseFloat(score) || 0));

  const color =
    level === "CRITICAL" ? "#ff2d55" :
    level === "HIGH"     ? "#ff9f0a" :
    level === "MEDIUM"   ? "#ffd60a" : "#30d158";

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx  = canvas.getContext("2d");
    const cx   = size / 2;
    const cy   = size / 2;
    const r    = size * 0.38;
    let frame  = 0;
    const total= 45;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const progress = Math.min(frame / total, 1);
      const angle    = (scoreN / 10) * Math.PI * 1.5 * progress;
      const start    = Math.PI * 0.75;

      // BG arc
      ctx.beginPath();
      ctx.arc(cx, cy, r, start, start + Math.PI * 1.5, false);
      ctx.strokeStyle = "rgba(255,255,255,0.06)";
      ctx.lineWidth   = 12;
      ctx.lineCap     = "round";
      ctx.stroke();

      // Score arc
      if (angle > 0) {
        const grad = ctx.createLinearGradient(0, 0, size, size);
        grad.addColorStop(0, color + "88");
        grad.addColorStop(1, color);
        ctx.beginPath();
        ctx.arc(cx, cy, r, start, start + angle, false);
        ctx.strokeStyle = grad;
        ctx.lineWidth   = 12;
        ctx.lineCap     = "round";
        ctx.shadowColor = color;
        ctx.shadowBlur  = 16;
        ctx.stroke();
        ctx.shadowBlur  = 0;
      }

      // Tick marks
      for (let i = 0; i <= 10; i++) {
        const a    = start + (i / 10) * Math.PI * 1.5;
        const r1   = r + 14;
        const r2   = r + (i % 5 === 0 ? 22 : 18);
        ctx.beginPath();
        ctx.moveTo(cx + r1 * Math.cos(a), cy + r1 * Math.sin(a));
        ctx.lineTo(cx + r2 * Math.cos(a), cy + r2 * Math.sin(a));
        ctx.strokeStyle = i % 5 === 0 ? "rgba(255,255,255,0.4)" : "rgba(255,255,255,0.15)";
        ctx.lineWidth   = i % 5 === 0 ? 2 : 1;
        ctx.stroke();
      }

      // Center score
      const disp = ((scoreN * progress) || 0).toFixed(1);
      ctx.fillStyle = color;
      ctx.font      = `bold ${size * 0.17}px ${SOC_FONT}`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.shadowColor = color;
      ctx.shadowBlur  = 12;
      ctx.fillText(disp, cx, cy - size * 0.06);
      ctx.shadowBlur  = 0;

      ctx.fillStyle    = "rgba(255,255,255,0.35)";
      ctx.font         = `${size * 0.08}px ${SOC_FONT}`;
      ctx.fillText("/ 10", cx, cy + size * 0.11);

      ctx.fillStyle    = color;
      ctx.font         = `bold ${size * 0.075}px ${SOC_FONT}`;
      ctx.shadowColor  = color;
      ctx.shadowBlur   = 8;
      ctx.fillText(level, cx, cy + size * 0.24);
      ctx.shadowBlur   = 0;
    };

    const animate = () => {
      frame++;
      draw();
      if (frame <= total) requestAnimationFrame(animate);
    };
    requestAnimationFrame(animate);
  }, [score, level, color, size, scoreN]);

  return (
    <canvas
      ref={canvasRef}
      width={size}
      height={size}
      style={{ display:"block" }}
    />
  );
}
