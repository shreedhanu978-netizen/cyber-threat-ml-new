// ─────────────────────────────────────────────────────────────────
//  components/VisualizationModal.jsx
//  Auto-pops when Multi Analysis result arrives
//  Shows: RiskGauge · ImpactRadar · Distribution bars · Prob/Impact chart
// ─────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { X, Activity, BarChart2, Target, Layers } from "lucide-react";
import RiskGauge   from "./RiskGauge";
import ImpactRadar from "./ImpactRadar";
import { SOC } from "./Primitives";
import { CAT_COLORS, PRIORITY_META, IMPACT_COLORS } from "../utils/riskEngine";

const TABS = [
  { id:"overview",  icon:<Activity size={12}/>,  label:"OVERVIEW"  },
  { id:"radar",     icon:<Target size={12}/>,    label:"RADAR"     },
  { id:"impact",    icon:<BarChart2 size={12}/>, label:"IMPACT"    },
  { id:"matrix",    icon:<Layers size={12}/>,    label:"BREAKDOWN" },
];

// ── Mini bar ─────────────────────────────────────────────────────
function Bar({ value, max, color, label, sub }) {
  const pct = Math.min(100, Math.round((value / Math.max(max, 0.01)) * 100));
  return (
    <div style={{ marginBottom:10 }}>
      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
        <span style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted }}>{label}</span>
        <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color }}>{sub}</span>
      </div>
      <div style={{ height:6, background:"#111a2e", borderRadius:3, overflow:"hidden" }}>
        <div style={{ width:`${pct}%`, height:"100%", background:`linear-gradient(90deg,${color}66,${color})`,
          borderRadius:3, transition:"width .8s ease", boxShadow:`0 0 6px ${color}` }} />
      </div>
    </div>
  );
}

export default function VisualizationModal({ result, onClose }) {
  const [tab, setTab] = useState("overview");
  if (!result) return null;

  const rs      = result.risk_summary || {};
  const threats = result.threats      || [];
  const dist    = rs.risk_distribution || {};
  const prio    = rs.priority_breakdown || {};

  return (
    <div style={{
      position:"fixed", inset:0, zIndex:1000,
      background:"rgba(0,0,0,0.82)", backdropFilter:"blur(6px)",
      display:"flex", alignItems:"center", justifyContent:"center",
      animation:"fadeUp .25s ease",
    }}>
      <div style={{
        background:"#08101e", border:`1px solid ${SOC.panelBorder}`,
        borderRadius:8, width:"min(900px,95vw)", maxHeight:"90vh",
        display:"flex", flexDirection:"column", overflow:"hidden",
        boxShadow:`0 0 60px rgba(0,212,255,.15)`,
      }}>
        {/* Header */}
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between",
          padding:"12px 20px", borderBottom:`1px solid ${SOC.panelBorder}`,
          background:SOC.panel }}>
          <div style={{ fontFamily:"'Orbitron',monospace", fontSize:13, color:"#00d4ff", letterSpacing:2 }}>
            ⚡ MULTI-VECTOR ANALYSIS VISUALIZATION
          </div>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            <span style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted }}>
              {threats.length} threats analyzed
            </span>
            <button onClick={onClose} style={{ background:"none", border:`1px solid ${SOC.panelBorder}`,
              borderRadius:4, cursor:"pointer", color:SOC.textMuted, padding:"4px 8px",
              display:"flex", alignItems:"center" }}>
              <X size={14}/>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", background:"#0a1420", borderBottom:`1px solid ${SOC.panelBorder}` }}>
          {TABS.map(t => (
            <div key={t.id} onClick={() => setTab(t.id)} style={{
              display:"flex", alignItems:"center", gap:6, padding:"8px 18px",
              cursor:"pointer", fontFamily:SOC.fontMono, fontSize:10,
              color: tab===t.id ? "#00d4ff" : SOC.textMuted,
              borderBottom: tab===t.id ? "2px solid #00d4ff" : "2px solid transparent",
              transition:"all .15s",
            }}>
              {t.icon} {t.label}
            </div>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex:1, overflow:"auto", padding:24 }}>

          {/* ── OVERVIEW ── */}
          {tab === "overview" && (
            <div>
              <div style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:24, marginBottom:24 }}>
                {/* Gauge */}
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:8 }}>
                  <RiskGauge score={rs.max_risk_score || 0} level={rs.overall_risk_level || "LOW"} size={180} />
                  <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2 }}>OVERALL RISK</div>
                </div>
                {/* Metrics */}
                <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, alignContent:"start" }}>
                  {[
                    { l:"MAX RISK SCORE",   v:`${rs.max_risk_score}/10`,     c: rs.overall_risk_level==="CRITICAL"?"#ff2d55":"#ff9f0a" },
                    { l:"AVG RISK SCORE",   v:`${rs.avg_risk_score}/10`,     c:"#ff9f0a" },
                    { l:"AVG PROBABILITY",  v:`${rs.avg_probability_0_5}/5`, c:"#64d2ff" },
                    { l:"AVG IMPACT",       v:`${rs.avg_impact_1_5}/5`,      c:"#bf5af2" },
                    { l:"THREATS ANALYZED", v:threats.length,                c:"#00d4ff" },
                    { l:"COVERAGE RATE",    v:`${result.gap_analysis?.coverage_rate}%`, c:"#30d158" },
                  ].map(m => (
                    <div key={m.l} style={{ background:"#040a14", border:`1px solid ${SOC.panelBorder}`,
                      borderRadius:4, padding:"10px 14px", textAlign:"center" }}>
                      <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:5 }}>{m.l}</div>
                      <div style={{ fontFamily:"'Orbitron',monospace", fontSize:16, fontWeight:700, color:m.c }}>{m.v}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Risk distribution */}
              <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
                <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:14 }}>
                  RISK LEVEL DISTRIBUTION
                </div>
                {[["CRITICAL","#ff2d55"],["HIGH","#ff9f0a"],["MEDIUM","#ffd60a"],["LOW","#30d158"]].map(([l,c]) => (
                  <Bar key={l} value={dist[l]||0} max={threats.length} color={c}
                    label={l} sub={`${dist[l]||0} threats`} />
                ))}
              </div>
            </div>
          )}

          {/* ── RADAR ── */}
          {tab === "radar" && (
            <div>
              <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:16 }}>
                THREAT ATTRIBUTE RADAR (top 3 highest-risk threats)
              </div>
              <div style={{ display:"flex", gap:24, flexWrap:"wrap" }}>
                <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4,
                  padding:20, display:"flex", alignItems:"center", justifyContent:"center" }}>
                  <ImpactRadar
                    threats={[...threats].sort((a,b)=>
                      (b.ml_prediction?.risk_score||0)-(a.ml_prediction?.risk_score||0)).slice(0,3)}
                    size={280}
                  />
                </div>
                <div style={{ flex:1, display:"flex", flexDirection:"column", gap:8 }}>
                  <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:4 }}>LEGEND</div>
                  {["#00d4ff","#ff2d55","#30d158"].map((c, i) => {
                    const t = [...threats].sort((a,b)=>
                      (b.ml_prediction?.risk_score||0)-(a.ml_prediction?.risk_score||0))[i];
                    if (!t) return null;
                    return (
                      <div key={i} style={{ display:"flex", alignItems:"center", gap:10,
                        background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
                        borderLeft:`3px solid ${c}`, borderRadius:4, padding:"8px 12px" }}>
                        <div style={{ width:8, height:8, borderRadius:"50%", background:c, flexShrink:0 }} />
                        <div>
                          <div style={{ fontFamily:SOC.fontBody, fontSize:12, color:"#e0eeff" }}>{t.name}</div>
                          <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted }}>
                            Risk: {t.ml_prediction?.risk_score} · Prob: {t.ml_prediction?.probability_score_0_5}/5 · Impact: {(t.impact_label || "").toUpperCase()} {t.ml_prediction?.impact_score_1_5}/5
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ── IMPACT ── */}
          {tab === "impact" && (
            <div>
              <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:16 }}>
                IMPACT · PROBABILITY · RISK SCORE PER THREAT
              </div>
              <div style={{ display:"grid", gap:8 }}>
                {[...threats].sort((a,b)=>(b.ml_prediction?.risk_score||0)-(a.ml_prediction?.risk_score||0))
                  .slice(0,15).map(t => {
                    const ml  = t.ml_prediction || {};
                    const col = t.risk?.color || "#888";
                    return (
                      <div key={t.id} style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
                        borderLeft:`3px solid ${col}`, borderRadius:4, padding:"10px 14px" }}>
                        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                          <span style={{ fontFamily:SOC.fontBody, fontSize:12, color:"#e0eeff" }}>{t.name}</span>
                          <div style={{ display:"flex", gap:6 }}>
                            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:col,
                              background:`${col}22`, padding:"2px 7px", borderRadius:3 }}>
                              {t.risk?.level}
                            </span>
                          </div>
                        </div>
                        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10 }}>
                          <div>
                            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:3 }}>
                              PROBABILITY (0-5)
                            </div>
                            <div style={{ height:5, background:"#111a2e", borderRadius:2, overflow:"hidden" }}>
                              <div style={{ width:`${((ml.probability_score_0_5||0)/5)*100}%`,
                                height:"100%", background:`linear-gradient(90deg,#64d2ff66,#64d2ff)`, borderRadius:2 }} />
                            </div>
                            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:"#64d2ff" }}>
                              {ml.probability_score_0_5}/5
                            </span>
                          </div>
                          <div>
                            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:3 }}>
                              IMPACT (1-5)
                            </div>
                            <div style={{ height:5, background:"#111a2e", borderRadius:2, overflow:"hidden" }}>
                              <div style={{ width:`${((ml.impact_score_1_5||0)/5)*100}%`,
                                height:"100%", background:`linear-gradient(90deg,#bf5af266,#bf5af2)`, borderRadius:2 }} />
                            </div>
                            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:"#bf5af2" }}>
                              {(t.impact_label || "").toUpperCase()} · {ml.impact_score_1_5}/5
                            </span>
                          </div>
                          <div>
                            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:3 }}>
                              RISK SCORE (1-10)
                            </div>
                            <div style={{ height:5, background:"#111a2e", borderRadius:2, overflow:"hidden" }}>
                              <div style={{ width:`${((ml.risk_score||0)/10)*100}%`,
                                height:"100%", background:`linear-gradient(90deg,${col}66,${col})`, borderRadius:2 }} />
                            </div>
                            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:col }}>
                              {ml.risk_score}/10
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* ── BREAKDOWN ── */}
          {tab === "matrix" && (
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:20 }}>
              {/* Priority */}
              <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
                <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:14 }}>
                  PRIORITY BREAKDOWN
                </div>
                {Object.entries(prio).filter(([,v])=>v>0).map(([p,v]) => {
                  const pm = PRIORITY_META[p] || PRIORITY_META.P3;
                  return <Bar key={p} value={v} max={threats.length} color={pm.color} label={pm.label} sub={`${v}`} />;
                })}
              </div>
              {/* Category */}
              <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
                <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:14 }}>
                  CATEGORY BREAKDOWN
                </div>
                {Object.entries(
                  threats.reduce((acc, t) => { acc[t.category]=(acc[t.category]||0)+1; return acc; }, {})
                ).sort(([,a],[,b])=>b-a).map(([cat, cnt]) => (
                  <Bar key={cat} value={cnt} max={threats.length}
                    color={CAT_COLORS[cat]||"#64d2ff"} label={cat} sub={`${cnt}`} />
                ))}
              </div>
              {/* ML confidence */}
              <div style={{ gridColumn:"1/-1", background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
                <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:12 }}>
                  ML MODEL CONFIDENCE PER THREAT
                </div>
                <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(200px,1fr))", gap:8 }}>
                  {threats.map(t => {
                    const conf = t.ml_prediction?.confidence || 0;
                    const col  = conf > 0.8 ? "#30d158" : conf > 0.6 ? "#ffd60a" : "#ff9f0a";
                    return (
                      <div key={t.id} style={{ background:"#040a14", border:`1px solid ${SOC.panelBorder}`,
                        borderRadius:4, padding:"8px 10px" }}>
                        <div style={{ fontFamily:SOC.fontBody, fontSize:11, color:"#c8d8e8", marginBottom:5 }}>
                          {t.name.length>22 ? t.name.slice(0,22)+"…" : t.name}
                        </div>
                        <div style={{ display:"flex", justifyContent:"space-between" }}>
                          <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>CONFIDENCE</span>
                          <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:col }}>
                            {Math.round(conf*100)}%
                          </span>
                        </div>
                        <div style={{ height:4, background:"#111a2e", borderRadius:2, marginTop:4 }}>
                          <div style={{ width:`${conf*100}%`, height:"100%",
                            background:`linear-gradient(90deg,${col}66,${col})`, borderRadius:2 }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
