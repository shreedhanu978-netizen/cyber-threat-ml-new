// ─────────────────────────────────────────────────────────────────
//  components/Primitives.jsx  –  Shared SOC UI building blocks
// ─────────────────────────────────────────────────────────────────
import React from "react";

export const SOC = {
  bg:          "#06080f",
  panel:       "#0b1120",
  panelBorder: "#1a2c4e",
  accent:      "#00d4ff",
  textMuted:   "#5a7a9a",
  fontHead:    "'Orbitron', monospace",
  fontMono:    "'Share Tech Mono', monospace",
  fontBody:    "'Exo 2', sans-serif",
};

export function ProbBar({ value, color, height = 6 }) {
  return (
    <div style={{ width:"100%", height, background:"#111a2e", borderRadius:3, overflow:"hidden" }}>
      <div style={{
        width:`${Math.min(100, Math.round((value||0)*100))}%`, height:"100%",
        background:`linear-gradient(90deg,${color}88,${color})`,
        borderRadius:3, transition:"width .8s ease", boxShadow:`0 0 6px ${color}`,
      }} />
    </div>
  );
}

export function RiskBadge({ risk }) {
  return (
    <span style={{
      fontFamily:SOC.fontHead, fontSize:10, fontWeight:700, letterSpacing:2,
      padding:"4px 10px", borderRadius:3,
      background:`${risk.color}22`, color:risk.color,
      border:`1px solid ${risk.color}`, boxShadow:`0 0 10px ${risk.color}44`,
    }}>{risk.level}</span>
  );
}

export function Spinner({ size=24, color="#00d4ff" }) {
  return (
    <div style={{
      width:size, height:size, borderRadius:"50%",
      border:`2px solid ${color}33`, borderTopColor:color,
      animation:"spin 1s linear infinite",
    }} />
  );
}

export function StatPill({ icon, label, value, color="#00d4ff" }) {
  return (
    <div style={{
      display:"flex", alignItems:"center", gap:8,
      padding:"6px 14px", background:SOC.panel,
      border:`1px solid ${SOC.panelBorder}`, borderRadius:4,
      fontFamily:SOC.fontMono,
    }}>
      <span style={{ color, fontSize:14 }}>{icon}</span>
      <span style={{ fontSize:11, color:SOC.textMuted }}>{label}</span>
      <span style={{ fontSize:13, color, fontWeight:700 }}>{value}</span>
    </div>
  );
}

export function MetricBox({ label, value, color }) {
  return (
    <div style={{
      background:"#040a14", border:`1px solid ${SOC.panelBorder}`,
      borderRadius:4, padding:"10px 14px", textAlign:"center",
    }}>
      <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:1, marginBottom:6 }}>{label}</div>
      <div style={{ fontFamily:SOC.fontHead, fontSize:16, fontWeight:700, color }}>{value}</div>
    </div>
  );
}

export function SectionHeader({ icon, label, count }) {
  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
      <span style={{ color:SOC.textMuted, fontSize:10 }}>{icon}</span>
      <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2 }}>{label}</span>
      <div style={{ flex:1, height:1, background:SOC.panelBorder }} />
      {count !== undefined && (
        <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>{count}</span>
      )}
    </div>
  );
}

export function ScanLine() {
  return (
    <div style={{ position:"absolute", inset:0, overflow:"hidden", pointerEvents:"none", zIndex:0 }}>
      <div style={{
        position:"absolute", left:0, right:0, height:2,
        background:"linear-gradient(180deg,transparent,rgba(0,212,255,.05),transparent)",
        animation:"scanline 5s linear infinite",
      }} />
    </div>
  );
}

export function EmptyState({ icon, title, subtitle, hints=[] }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:400, gap:20, padding:40 }}>
      <div style={{ fontSize:48, opacity:.4 }}>{icon}</div>
      <div style={{ fontFamily:SOC.fontHead, fontSize:15, color:SOC.accent, letterSpacing:3 }}>{title}</div>
      <div style={{ fontFamily:SOC.fontBody, fontSize:13, color:SOC.textMuted, textAlign:"center", maxWidth:360, lineHeight:1.7 }}>{subtitle}</div>
      {hints.length > 0 && (
        <div style={{ display:"grid", gridTemplateColumns:`repeat(${hints.length},1fr)`, gap:12, marginTop:8 }}>
          {hints.map(h => (
            <div key={h.label} style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:14, textAlign:"center" }}>
              <div style={{ marginBottom:8, fontSize:20 }}>{h.icon}</div>
              <div style={{ fontFamily:SOC.fontHead, fontSize:9, color:"#c8d8e8", marginBottom:4 }}>{h.label}</div>
              <div style={{ fontFamily:SOC.fontBody, fontSize:10, color:SOC.textMuted }}>{h.desc}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function LoadingPanel({ message="ANALYZING..." }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:400, gap:16 }}>
      <Spinner size={40} />
      <div style={{ fontFamily:SOC.fontHead, fontSize:12, color:SOC.accent, letterSpacing:3 }}>{message}</div>
    </div>
  );
}

export function ErrorPanel({ message }) {
  return (
    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", minHeight:200, gap:12 }}>
      <div style={{ fontSize:32 }}>⚠️</div>
      <div style={{ fontFamily:SOC.fontHead, fontSize:12, color:"#ff2d55", letterSpacing:2 }}>API ERROR</div>
      <div style={{ fontFamily:SOC.fontMono, fontSize:11, color:"#ff2d55aa", maxWidth:400, textAlign:"center" }}>{message}</div>
      <div style={{ fontFamily:SOC.fontBody, fontSize:11, color:SOC.textMuted }}>Ensure backend is running on port 8000</div>
    </div>
  );
}
