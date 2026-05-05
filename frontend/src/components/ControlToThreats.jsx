// ─────────────────────────────────────────────────────────────────
//  ControlToThreats.jsx  –  Mode 2: Control → Threats Mitigated
// ─────────────────────────────────────────────────────────────────
import React from "react";
import { Shield } from "lucide-react";
import { SOC, ProbBar, MetricBox, SectionHeader, LoadingPanel, ErrorPanel, EmptyState } from "./Primitives";
import { ThreatCard } from "./Cards";
import { CAT_COLORS, PRIORITY_META } from "../utils/riskEngine";

export default function ControlToThreats({ result, loading, error }) {
  if (loading) return <LoadingPanel message="LOADING CONTROL DATA..." />;
  if (error)   return <ErrorPanel message={error} />;
  if (!result) return (
    <EmptyState icon="🔐" title="SELECT A CONTROL"
      subtitle="Choose a security control to see every threat it mitigates with ML risk scores and impact analysis."
      hints={[
        { icon:"🛡", label:"THREAT MAP",     desc:"All mitigated threats"  },
        { icon:"📊", label:"RISK COVERAGE",  desc:"Avg risk score reduced" },
        { icon:"🎯", label:"EFFECTIVENESS",  desc:"Control efficiency %"   },
      ]}
    />
  );

  const { control, threats, stats } = result;
  const pm       = control.priority_meta || PRIORITY_META[control.priority] || PRIORITY_META.P3;
  const catColor = CAT_COLORS[control.category] || "#64d2ff";

  return (
    <div className="animate-fadeUp" style={{ padding:24 }}>
      <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderTop:`2px solid ${pm.color}`, borderRadius:4, padding:"20px 24px", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>CONTROL PROFILE · {control.id}</div>
            <div style={{ fontFamily:SOC.fontHead, fontSize:20, fontWeight:700, color:"#e8f4ff", marginBottom:6 }}>{control.name}</div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:11, color:catColor }}>{control.category} · {control.implementation} · {control.cost_tier} cost</div>
          </div>
          <span style={{ fontFamily:SOC.fontHead, fontSize:10, padding:"4px 12px", borderRadius:3, background:pm.bg, color:pm.color, border:`1px solid ${pm.color}` }}>
            {pm.label}
          </span>
        </div>
        <div style={{ fontFamily:SOC.fontBody, fontSize:13, color:SOC.textMuted, marginBottom:16, lineHeight:1.7 }}>{control.description}</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:16 }}>
          <MetricBox label="EFFECTIVENESS"   value={`${stats.coverage_score}%`} color="#30d158" />
          <MetricBox label="THREATS COVERED" value={stats.total_threats}         color={SOC.accent} />
          <MetricBox label="AVG RISK SCORE"  value={stats.avg_risk_score}        color="#ff9f0a" />
          <MetricBox label="PRIORITY"        value={control.priority}            color={pm.color} />
        </div>
        <ProbBar value={control.effectiveness} color="#30d158" />
        <div style={{ display:"flex", gap:10, marginTop:14, flexWrap:"wrap" }}>
          <div style={{ fontFamily:SOC.fontMono, fontSize:10, padding:"4px 10px", background:"rgba(255,45,85,.15)", color:"#ff2d55", borderRadius:3 }}>
            {stats.critical_count} CRITICAL
          </div>
          <div style={{ fontFamily:SOC.fontMono, fontSize:10, padding:"4px 10px", background:"rgba(255,159,10,.15)", color:"#ff9f0a", borderRadius:3 }}>
            {stats.high_count} HIGH
          </div>
          <div style={{ fontFamily:SOC.fontMono, fontSize:10, padding:"4px 10px", background:"rgba(0,212,255,.12)", color:SOC.accent, borderRadius:3 }}>
            {stats.total_threats} TOTAL THREATS MITIGATED
          </div>
        </div>
      </div>

      <SectionHeader icon={<Shield size={10}/>} label="THREATS MITIGATED" count={`${threats.length} THREATS`} />
      {threats.length === 0 ? (
        <div style={{ textAlign:"center", padding:40, fontFamily:SOC.fontMono, fontSize:12, color:SOC.textMuted }}>
          No threats directly mapped. This control provides governance coverage.
        </div>
      ) : (
        <div style={{ display:"grid", gap:10 }}>
          {threats.map((t, i) => <ThreatCard key={t.id} threat={t} rank={i+1} delay={i*0.06} />)}
        </div>
      )}
    </div>
  );
}
