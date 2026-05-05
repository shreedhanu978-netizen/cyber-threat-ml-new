// ─────────────────────────────────────────────────────────────────
//  ThreatToControls.jsx  –  Mode 1: Threat → ML-ranked Controls
// ─────────────────────────────────────────────────────────────────
import React from "react";
import { TrendingUp, Radio, Lock } from "lucide-react";
import { SOC, RiskBadge, ProbBar, MetricBox, SectionHeader, LoadingPanel, ErrorPanel, EmptyState } from "./Primitives";
import { ControlCard } from "./Cards";
import { CAT_COLORS, PRIORITY_META } from "../utils/riskEngine";

export default function ThreatToControls({ result, loading, error }) {
  if (loading) return <LoadingPanel message="ML SCORING CONTROLS..." />;
  if (error)   return <ErrorPanel message={error} />;
  if (!result) return (
    <EmptyState icon="🛡" title="SELECT A THREAT"
      subtitle="Choose a threat to receive ML-ranked control recommendations with risk prediction."
      hints={[
        { icon:"🤖", label:"ML ENSEMBLE",    desc:"RF + GB + KNN scoring" },
        { icon:"📈", label:"RISK SCORE 1-10", desc:"Weight × probability"  },
        { icon:"🎯", label:"P1–P5 PRIORITY",  desc:"Actionable steps"      },
      ]}
    />
  );

  const { threat, ml_analysis, prediction, recommendations } = result;
  const risk     = threat.risk      || {};
  const ml       = ml_analysis      || {};
  const catColor = CAT_COLORS[threat.category] || "#64d2ff";

  return (
    <div className="animate-fadeUp" style={{ padding:24 }}>
      {/* Threat header */}
      <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderTop:`2px solid ${risk.color}`, borderRadius:4, padding:"20px 24px", marginBottom:20 }}>
        <div style={{ display:"flex", justifyContent:"space-between", marginBottom:16 }}>
          <div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>
              THREAT PROFILE · {threat.id} · {ml.individual_predictions ? `RF:${ml.individual_predictions.random_forest} GB:${ml.individual_predictions.gradient_boosting} KNN:${ml.individual_predictions.knn}` : ""}
            </div>
            <div style={{ fontFamily:SOC.fontHead, fontSize:20, fontWeight:700, color:"#e8f4ff", marginBottom:6 }}>{threat.name}</div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:11, color:catColor }}>{threat.category} · Trend: {threat.trend}</div>
          </div>
          <RiskBadge risk={risk} />
        </div>
        <div style={{ fontFamily:SOC.fontBody, fontSize:13, color:SOC.textMuted, marginBottom:16, lineHeight:1.7 }}>{threat.description}</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:10 }}>
          <MetricBox label="RISK SCORE (1-10)"   value={`${ml.risk_score}/10`}                color={risk.color} />
          <MetricBox label="PROBABILITY (0-5)"   value={`${ml.probability_score_0_5}/5`}      color="#64d2ff"    />
          <MetricBox label="IMPACT (1-5)"        value={`${ml.impact_score_1_5}/5`}           color="#bf5af2"    />
          <MetricBox label="IMPACT LEVEL"        value={threat.impact_label?.toUpperCase()}   color={risk.color} />
          <MetricBox label="ML CONFIDENCE"       value={`${Math.round((ml.confidence||0)*100)}%`} color="#30d158" />
        </div>
      </div>

      {/* Prediction + Recommendations */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16, marginBottom:20 }}>
        <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
          <SectionHeader icon={<TrendingUp size={10}/>} label="THREAT PREDICTION" />
          {[
            { label:"EXPLOITATION TIMEFRAME", value: prediction?.timeframe,   color:risk.color  },
            { label:"DAMAGE POTENTIAL",        value: prediction?.damage,      color:"#ff9f0a"   },
            { label:"TREND",                   value: prediction?.trend,       color: prediction?.trend_color||"#ffd60a" },
            { label:"OVERALL RISK LEVEL",      value: risk.level,              color:risk.color  },
          ].map(p => (
            <div key={p.label} style={{ display:"flex", justifyContent:"space-between", padding:"8px 0", borderBottom:`1px solid ${SOC.panelBorder}22` }}>
              <span style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted }}>{p.label}</span>
              <span style={{ fontFamily:SOC.fontHead, fontSize:11, color:p.color }}>{p.value}</span>
            </div>
          ))}
          <div style={{ marginTop:14 }}>
            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, marginBottom:6 }}>PROBABILITY METER (0–5)</div>
            <ProbBar value={(ml.probability_score_0_5||0)/5} color={risk.color} />
            <div style={{ fontFamily:SOC.fontMono, fontSize:10, color:risk.color, marginTop:4 }}>
              {ml.probability_score_0_5}/5 exploitation likelihood
            </div>
          </div>
        </div>

        <div style={{ background:SOC.panel, border:`1px solid ${SOC.panelBorder}`, borderRadius:4, padding:"16px 20px" }}>
          <SectionHeader icon={<Radio size={10}/>} label="RESPONSE RECOMMENDATIONS" />
          {(prediction?.recommendations||[]).map((rec, i) => {
            const pm = PRIORITY_META[rec.priority] || PRIORITY_META.P5;
            return (
              <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"7px 0", borderBottom:`1px solid ${SOC.panelBorder}22` }}>
                <span style={{ fontFamily:SOC.fontHead, fontSize:9, padding:"2px 6px", borderRadius:2, background:pm.bg, color:pm.color, flexShrink:0, marginTop:1 }}>
                  {rec.priority}
                </span>
                <span style={{ fontFamily:SOC.fontBody, fontSize:11, color:"#c8d8e8", lineHeight:1.5 }}>{rec.action}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* ML-ranked Controls */}
      <SectionHeader icon={<Lock size={10}/>} label={`TOP ${recommendations?.length||0} ML-RECOMMENDED CONTROLS`} />
      <div style={{ display:"grid", gap:10 }}>
        {(recommendations||[]).map((c, i) => <ControlCard key={c.id} ctrl={c} rank={c.rank||i+1} delay={i*0.07} />)}
      </div>
    </div>
  );
}
