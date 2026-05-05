// ─────────────────────────────────────────────────────────────────
//  components/MultiAnalysis.jsx  –  MODIFIED for ML scales
//  New: + button, auto-popup viz, impact (1-5), prob (0-5),
//       risk score (1-10), overall risk level
// ─────────────────────────────────────────────────────────────────
import React, { useState, useEffect } from "react";
import { Zap, AlertTriangle, BarChart2, Plus, X } from "lucide-react";
import {
  SOC, ProbBar, MetricBox, RiskBadge,
  SectionHeader, LoadingPanel, ErrorPanel, EmptyState
} from "./Primitives";
import { ThreatCard } from "./Cards";
import { PRIORITY_META } from "../utils/riskEngine";
import VisualizationModal from "./VisualizationModal";

// ── Mini scale badge ──────────────────────────────────────────────
function ScaleBadge({ label, value, maxVal, color }) {
  return (
    <div style={{ textAlign:"center" }}>
      <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:4 }}>{label}</div>
      <div style={{ fontFamily:"'Orbitron',monospace", fontSize:14, fontWeight:700, color }}>{value}</div>
      <div style={{ fontFamily:SOC.fontMono, fontSize:8, color:SOC.textMuted }}>/ {maxVal}</div>
    </div>
  );
}

export default function MultiAnalysis({ result, loading, error }) {
  const [showViz, setShowViz] = useState(false);

  // Auto-popup visualization when result arrives
  useEffect(() => {
    if (result) setShowViz(true);
  }, [result]);

  if (loading) return <LoadingPanel message="RUNNING ML ANALYSIS..." />;
  if (error)   return <ErrorPanel message={error} />;
  if (!result) return (
    <EmptyState
      icon="🔀"
      title="SELECT THREATS & CONTROLS"
      subtitle="Use the + buttons in the left panel to add multiple threats and controls. Visualization auto-opens with ML results."
      hints={[
        { icon:"🤖", label:"ML ENSEMBLE",     desc:"RF + GB + KNN models"  },
        { icon:"📊", label:"AUTO-VIZUALIZE",  desc:"Charts pop up instantly"},
        { icon:"⚠️", label:"GAP ANALYSIS",    desc:"Find uncovered vectors" },
      ]}
    />
  );

  const { threats, controls, recommended_controls, coverage_matrix,
          gap_analysis, risk_summary, meta } = result;
  const rs       = risk_summary || {};
  const gapData  = gap_analysis || {};
  const overallColor = rs.overall_risk_color || "#ff9f0a";

  return (
    <div style={{ padding:24 }}>
      {/* Viz modal */}
      {showViz && <VisualizationModal result={result} onClose={() => setShowViz(false)} />}

      {/* ── Summary header ── */}
      <div style={{
        background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
        borderTop:`2px solid ${overallColor}`, borderRadius:4,
        padding:"20px 24px", marginBottom:20,
        animation:"fadeUp .4s ease",
      }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", marginBottom:16 }}>
          <div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>
              MULTI-VECTOR ML ANALYSIS · {meta?.analysis_model || "Ensemble"}
            </div>
            <div style={{ fontFamily:"'Orbitron',monospace", fontSize:18, fontWeight:700, color:"#e8f4ff" }}>
              {threats.length} Threats · {controls.length} Controls Evaluated
            </div>
          </div>
          {/* Visualize button */}
          <button
            onClick={() => setShowViz(true)}
            style={{
              display:"flex", alignItems:"center", gap:8,
              padding:"10px 18px", borderRadius:4, cursor:"pointer",
              fontFamily:"'Orbitron',monospace", fontSize:11, letterSpacing:1.5,
              background:`${SOC.accent}20`, color:SOC.accent,
              border:`1px solid ${SOC.accent}`, transition:"all .2s",
            }}
          >
            <BarChart2 size={14} />
            VISUALIZE
          </button>
        </div>

        {/* ── 6 metric boxes ── */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(6,1fr)", gap:10, marginBottom:16 }}>
          <MetricBox label="THREATS"     value={threats.length}              color={SOC.accent}    />
          <MetricBox label="CONTROLS"    value={controls.length}             color="#30d158"       />
          <MetricBox label="AVG RISK"    value={`${rs.avg_risk_score}/10`}   color="#ff9f0a"       />
          <MetricBox label="MAX RISK"    value={`${rs.max_risk_score}/10`}   color={overallColor}  />
          <MetricBox label="COVERAGE"    value={`${gapData.coverage_rate}%`} color="#30d158"       />
          <MetricBox label="GAPS"        value={gapData.gap_count}
            color={gapData.gap_count > 0 ? "#ff2d55" : "#30d158"} />
        </div>

        {/* ── NEW: Scale indicators row ── */}
        <div style={{
          display:"grid", gridTemplateColumns:"1fr 1fr 1fr 1fr 1fr",
          gap:12, background:"#040a14", border:`1px solid ${SOC.panelBorder}`,
          borderRadius:4, padding:"14px 20px",
        }}>
          <ScaleBadge label="MAX RISK SCORE"  value={rs.max_risk_score}        maxVal="10" color={overallColor}/>
          <ScaleBadge label="AVG PROBABILITY" value={rs.avg_probability_0_5}   maxVal="5"  color="#64d2ff"   />
          <ScaleBadge label="AVG IMPACT"      value={rs.avg_impact_1_5}        maxVal="5"  color="#bf5af2"   />
          <ScaleBadge label="OVERALL RISK"    value={rs.overall_risk_level}    maxVal=""   color={overallColor}/>
          <ScaleBadge label="CRITICAL COUNT"  value={rs.critical_count}        maxVal={threats.length} color="#ff2d55"/>
        </div>

        {/* Coverage bar */}
        <div style={{ marginTop:14 }}>
          <div style={{ display:"flex", justifyContent:"space-between", marginBottom:6 }}>
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>THREAT COVERAGE RATE</span>
            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:11, color:"#30d158" }}>
              {gapData.coverage_rate}%
            </span>
          </div>
          <ProbBar value={(gapData.coverage_rate||0) / 100} color="#30d158" />
        </div>

        {/* Priority pills */}
        <div style={{ display:"flex", gap:8, marginTop:14, flexWrap:"wrap" }}>
          {Object.entries(rs.priority_breakdown || {}).filter(([,v])=>v>0).map(([p,v]) => {
            const pm = PRIORITY_META[p] || PRIORITY_META.P3;
            return (
              <div key={p} style={{ fontFamily:SOC.fontMono, fontSize:10, padding:"4px 10px",
                background:pm.bg, color:pm.color, borderRadius:3 }}>
                {p}: {v} threats
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Recommended controls ── */}
      <div style={{ marginBottom:20 }}>
        <SectionHeader icon={<Zap size={10}/>} label="TOP RECOMMENDED CONTROLS (ML-scored coverage)" />
        <div style={{ display:"grid", gap:10 }}>
          {(recommended_controls || []).map((r, i) => {
            const pm = r.priority_meta || PRIORITY_META.P3;
            return (
              <div key={r.id} style={{
                background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
                borderLeft:`3px solid ${pm.color}`, borderRadius:4,
                padding:"12px 16px", display:"flex", alignItems:"center", gap:14,
                animation:"slideInRight .4s ease forwards", opacity:0,
                animationDelay:`${i*0.05}s`, animationFillMode:"forwards",
              }}>
                <div style={{ width:32, height:32, borderRadius:"50%",
                  background:`${SOC.accent}20`, border:`1px solid ${SOC.accent}60`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontFamily:"'Orbitron',monospace", fontSize:10, color:SOC.accent, flexShrink:0 }}>
                  #{i+1}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:SOC.fontBody, fontSize:13, fontWeight:600, color:"#e0eeff", marginBottom:2 }}>
                    {r.name}
                  </div>
                  <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted }}>
                    {r.category} · Eff: {Math.round((r.effectiveness||0)*100)}% · {r.priority}
                  </div>
                </div>
                <div style={{ textAlign:"center", flexShrink:0 }}>
                  <div style={{ fontFamily:"'Orbitron',monospace", fontSize:18, color:SOC.accent }}>
                    {r.covers_count || 0}
                  </div>
                  <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>COVERS</div>
                </div>
                <div style={{ width:90, flexShrink:0 }}>
                  <ProbBar value={(r.cover_pct||0)/100} color={SOC.accent} />
                  <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginTop:3 }}>
                    {r.cover_pct}% coverage
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Coverage matrix ── */}
      {(coverage_matrix||[]).length > 0 && threats.length > 0 && (
        <div style={{ marginBottom:20 }}>
          <SectionHeader label="CONTROL × THREAT COVERAGE MATRIX" />
          <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
            borderRadius:4, overflowX:"auto" }}>
            <table style={{ width:"100%", borderCollapse:"collapse",
              fontFamily:SOC.fontMono, fontSize:10 }}>
              <thead>
                <tr style={{ borderBottom:`1px solid ${SOC.panelBorder}` }}>
                  <th style={{ padding:"10px 14px", textAlign:"left", color:SOC.textMuted,
                    fontWeight:400, minWidth:200 }}>CONTROL \ THREAT</th>
                  {threats.map(t => (
                    <th key={t.id} style={{ padding:"8px 10px", color:SOC.textMuted, fontWeight:400, fontSize:9 }}>
                      {t.id}
                    </th>
                  ))}
                  <th style={{ padding:"8px 10px", color:SOC.textMuted, fontWeight:400 }}>TOTAL</th>
                </tr>
              </thead>
              <tbody>
                {coverage_matrix.map(row => (
                  <tr key={row.control_id} style={{ borderBottom:`1px solid ${SOC.panelBorder}22` }}>
                    <td style={{ padding:"8px 14px", color:SOC.accent, fontSize:11 }}>
                      {row.control_id} · {(row.control_name||"").slice(0,22)}
                    </td>
                    {(row.cells||[]).map(cell => (
                      <td key={cell.threat_id} style={{ padding:"8px 10px", textAlign:"center" }}>
                        {cell.covered
                          ? <span style={{ color:"#30d158", fontSize:16 }}>✓</span>
                          : <span style={{ color:"#1a2c4e",  fontSize:16 }}>·</span>}
                      </td>
                    ))}
                    <td style={{ padding:"8px 10px", textAlign:"center",
                      fontFamily:"'Orbitron',monospace", fontSize:12, color:SOC.accent }}>
                      {row.total_covered}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ── Gap analysis ── */}
      {(gapData.uncovered_threats||[]).length > 0 && (
        <div>
          <div style={{ display:"flex", alignItems:"center", gap:8, marginBottom:12 }}>
            <AlertTriangle size={12} color="#ff2d55" />
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:"#ff2d55", letterSpacing:2 }}>
              COVERAGE GAPS — {gapData.gap_count} UNCOVERED THREATS
            </span>
            <div style={{ flex:1, height:1, background:"#ff2d5540" }} />
          </div>
          <div style={{ display:"grid", gap:8 }}>
            {gapData.uncovered_threats.map((t, i) => (
              <ThreatCard key={t.id} threat={t} rank={i+1} delay={i*0.05} />
            ))}
          </div>
        </div>
      )}

      {gapData.gap_count === 0 && threats.length > 0 && controls.length > 0 && (
        <div style={{
          textAlign:"center", padding:24,
          background:"rgba(48,209,88,.08)", border:"1px solid rgba(48,209,88,.3)",
          borderRadius:4, fontFamily:"'Orbitron',monospace", fontSize:13,
          color:"#30d158", letterSpacing:2,
        }}>
          ✓ FULL COVERAGE — All selected threats mitigated by selected controls
        </div>
      )}
    </div>
  );
}
