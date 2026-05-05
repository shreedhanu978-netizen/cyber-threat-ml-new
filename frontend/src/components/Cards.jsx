// ─────────────────────────────────────────────────────────────────
//  components/Cards.jsx  –  ThreatCard & ControlCard
// ─────────────────────────────────────────────────────────────────
import React from "react";
import { ProbBar, RiskBadge, SOC } from "./Primitives";
import { CAT_COLORS, PRIORITY_META } from "../utils/riskEngine";

export function ThreatCard({ threat, rank, delay=0 }) {
  const risk     = threat.risk || {};
  const catColor = CAT_COLORS[threat.category] || "#64d2ff";
  const ml       = threat.ml_prediction || {};

  return (
    <div className="soc-card-hover" style={{
      background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
      borderLeft:`3px solid ${risk.color||"#64d2ff"}`, borderRadius:4, padding:"14px 16px",
      animation:"slideInRight .4s ease forwards", opacity:0,
      animationDelay:`${delay}s`, animationFillMode:"forwards",
    }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {rank !== undefined && (
            <div style={{
              width:28, height:28, borderRadius:"50%",
              background:`${risk.color||"#64d2ff"}20`, border:`1px solid ${risk.color||"#64d2ff"}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontFamily:SOC.fontHead, fontSize:10, color:risk.color||"#64d2ff", fontWeight:700, flexShrink:0,
            }}>{String(rank).padStart(2,"0")}</div>
          )}
          <div>
            <div style={{ fontFamily:SOC.fontBody, fontSize:13, fontWeight:600, color:"#e0eeff", marginBottom:2 }}>{threat.name}</div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:catColor }}>{threat.category} · {threat.id}</div>
          </div>
        </div>
        {risk.level && <RiskBadge risk={risk} />}
      </div>
      <div style={{ fontFamily:SOC.fontBody, fontSize:11, color:SOC.textMuted, marginBottom:10, lineHeight:1.5 }}>
        {threat.description}
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>PROB (0-5)</span>
            <span style={{ fontFamily:SOC.fontHead, fontSize:10, color:"#64d2ff" }}>{ml.probability_score_0_5||0}/5</span>
          </div>
          <ProbBar value={(ml.probability_score_0_5||0)/5} color="#64d2ff" />
        </div>
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>IMPACT</span>
            <span style={{ fontFamily:SOC.fontHead, fontSize:10, color:"#bf5af2" }}>
              {(threat.impact_label || "").toUpperCase()} · {threat.impact_score || ml.impact_score_1_5 || 0}/5
            </span>
          </div>
          <ProbBar value={(threat.impact_score || ml.impact_score_1_5 || 0)/5} color="#bf5af2" />
        </div>
        <div>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>RISK (1-10)</span>
            <span style={{ fontFamily:SOC.fontHead, fontSize:10, color:risk.color||"#888" }}>{risk.score||0}/10</span>
          </div>
          <ProbBar value={(risk.score||0)/10} color={risk.color||"#888"} />
        </div>
      </div>
    </div>
  );
}

export function ControlCard({ ctrl, rank, delay=0 }) {
  const pm       = PRIORITY_META[ctrl.priority] || PRIORITY_META.P3;
  const catColor = CAT_COLORS[ctrl.category]    || "#64d2ff";

  return (
    <div className="soc-card-hover" style={{
      background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
      borderLeft:`3px solid ${pm.color}`, borderRadius:4, padding:"14px 16px",
      animation:"slideInRight .4s ease forwards", opacity:0,
      animationDelay:`${delay}s`, animationFillMode:"forwards",
    }}>
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between", marginBottom:8 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {rank !== undefined && (
            <div style={{
              width:28, height:28, borderRadius:"50%",
              background:`${pm.color}20`, border:`1px solid ${pm.color}`,
              display:"flex", alignItems:"center", justifyContent:"center",
              fontFamily:SOC.fontHead, fontSize:10, color:pm.color, fontWeight:700, flexShrink:0,
            }}>{String(rank).padStart(2,"0")}</div>
          )}
          <div>
            <div style={{ fontFamily:SOC.fontBody, fontSize:13, fontWeight:600, color:"#e0eeff", marginBottom:2 }}>{ctrl.name}</div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:catColor }}>{ctrl.category} · {ctrl.id}</div>
          </div>
        </div>
        <span style={{ fontFamily:SOC.fontHead, fontSize:9, padding:"3px 8px", borderRadius:2, background:pm.bg, color:pm.color, letterSpacing:1 }}>
          {ctrl.priority}
        </span>
      </div>
      <div style={{ fontFamily:SOC.fontBody, fontSize:11, color:SOC.textMuted, marginBottom:10, lineHeight:1.5 }}>
        {ctrl.description}
      </div>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
        <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>EFFECTIVENESS</span>
        <span style={{ fontFamily:SOC.fontHead, fontSize:12, color:"#30d158" }}>{Math.round((ctrl.effectiveness||0)*100)}%</span>
      </div>
      <ProbBar value={ctrl.effectiveness||0} color="#30d158" height={4} />
      <div style={{ marginTop:8, fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>{pm.label}</div>
    </div>
  );
}
