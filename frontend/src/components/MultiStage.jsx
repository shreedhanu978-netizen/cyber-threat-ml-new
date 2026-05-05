// ─────────────────────────────────────────────────────────────────
//  components/MultiStage.jsx  –  N-stage threat modeling pipeline
// ─────────────────────────────────────────────────────────────────
import React from "react";
import { Shield, TrendingUp, AlertTriangle, CheckCircle2, ChevronRight } from "lucide-react";

const COLOR = {
  CRITICAL: "#ff2d55",
  HIGH:     "#ff9f0a",
  MEDIUM:   "#ffd60a",
  LOW:      "#30d158",
};

const RISK_BG = {
  CRITICAL: "rgba(255,45,85,0.12)",
  HIGH:     "rgba(255,159,10,0.12)",
  MEDIUM:   "rgba(255,214,10,0.10)",
  LOW:      "rgba(48,209,88,0.10)",
};

const P_COLOR = { P1: "#ff2d55", P2: "#ff9f0a", P3: "#ffd60a", P4: "#64d2ff", P5: "#30d158" };

function Spinner() {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 200, color: "#64d2ff" }}>
      <div style={{ width: 48, height: 48, border: "3px solid rgba(100,210,255,.2)", borderTopColor: "#64d2ff",
        borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
    </div>
  );
}

function ScoreBar({ value, max = 10, color }) {
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div style={{ height: 6, background: "rgba(255,255,255,.08)", borderRadius: 3, overflow: "hidden" }}>
      <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: 3,
        boxShadow: `0 0 8px ${color}88`, transition: "width .6s ease" }} />
    </div>
  );
}

function StageCard({ stage }) {
  const { stage: num, threat, ml_prediction, top_controls, cumulative_risk, stage_risk_color } = stage;
  if (stage.error) {
    return (
      <div style={{ padding: 16, border: "1px solid #ff2d5544", borderRadius: 10, marginBottom: 16,
        background: "rgba(255,45,85,.06)" }}>
        <span style={{ color: "#ff2d55" }}>Stage {num}: {stage.error}</span>
      </div>
    );
  }

  const rl = ml_prediction?.risk_level || "LOW";
  const rs = ml_prediction?.risk_score || 0;
  const conf = ml_prediction?.confidence || 0;

  return (
    <div style={{ border: `1px solid ${stage_risk_color}44`, borderRadius: 12, marginBottom: 20,
      background: RISK_BG[rl] || "rgba(255,255,255,.03)", overflow: "hidden" }}>
      {/* Stage Header */}
      <div style={{ background: `linear-gradient(90deg, ${stage_risk_color}22, transparent)`,
        padding: "12px 16px", display: "flex", alignItems: "center", gap: 12,
        borderBottom: `1px solid ${stage_risk_color}22` }}>
        <div style={{ width: 32, height: 32, borderRadius: "50%", background: stage_risk_color,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
          fontWeight: 700, color: "#000", flexShrink: 0 }}>{num}</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontWeight: 700, fontSize: 15, color: "#eaf0ff" }}>{threat?.name}</div>
          <div style={{ fontSize: 11, color: "#788" }}>{threat?.category} · {threat?.mitre_id || "N/A"}</div>
          <div style={{ fontSize: 10, color: "#566", marginTop: 4 }}>{threat?.description || "No description available."}</div>
        </div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: stage_risk_color, fontWeight: 700, fontSize: 18 }}>{rs?.toFixed(1)}/10</div>
          <div style={{ fontSize: 10, color: "#566" }}>RISK SCORE</div>
        </div>
        <div style={{ padding: "4px 10px", borderRadius: 20, background: stage_risk_color,
          color: "#000", fontWeight: 800, fontSize: 11 }}>{rl}</div>
      </div>

      {/* Stage Body */}
      <div style={{ padding: "14px 16px", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
        {/* ML Metrics */}
        <div>
          <div style={{ fontSize: 11, color: "#566", marginBottom: 8, fontWeight: 600 }}>ML ANALYSIS</div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: "#788" }}>Probability</span>
              <span style={{ color: "#eaf0ff" }}>{(threat?.probability_0_5 || 0).toFixed(2)}/5</span>
            </div>
            <ScoreBar value={threat?.probability_0_5 || 0} max={5} color={stage_risk_color} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: "#788" }}>Impact</span>
              <span style={{ color: "#eaf0ff" }}>{threat?.impact_label?.toUpperCase()} · {threat?.impact_score || 0}</span>
            </div>
            <ScoreBar value={threat?.impact_score || 0} max={5} color={stage_risk_color} />
          </div>
          <div style={{ marginBottom: 8 }}>
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 4 }}>
              <span style={{ color: "#788" }}>ML Confidence</span>
              <span style={{ color: "#eaf0ff" }}>{(conf * 100).toFixed(0)}%</span>
            </div>
            <ScoreBar value={conf} max={1} color="#64d2ff" />
          </div>
          <div style={{ marginTop: 8, padding: "6px 10px", borderRadius: 6,
            background: "rgba(100,210,255,.08)", fontSize: 11, color: "#64d2ff" }}>
            Cumulative risk: <strong>{cumulative_risk?.toFixed(2)}/10</strong>
          </div>
        </div>

        {/* Top Controls */}
        <div>
          <div style={{ fontSize: 11, color: "#566", marginBottom: 8, fontWeight: 600 }}>
            TOP RECOMMENDED CONTROLS
          </div>
          {(top_controls || []).map((ctrl, i) => (
            <div key={ctrl.id} style={{ marginBottom: 8, padding: "7px 10px", borderRadius: 7,
              background: "rgba(255,255,255,.04)", border: "1px solid rgba(255,255,255,.07)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, marginBottom: 3 }}>
                <span style={{ fontSize: 10, fontWeight: 700, color: "#000", background: P_COLOR[ctrl.priority],
                  padding: "1px 5px", borderRadius: 4 }}>{ctrl.priority}</span>
                <span style={{ fontSize: 12, color: "#c8d8e8", fontWeight: 600 }}>{ctrl.name}</span>
              </div>
              <div style={{ fontSize: 10, color: "#566" }}>
                {ctrl.category} · eff: {(ctrl.effectiveness * 100).toFixed(0)}%
              </div>
              <ScoreBar value={ctrl.effectiveness} max={1} color={P_COLOR[ctrl.priority] || "#64d2ff"} />
            </div>
          ))}

          {stage.prediction && (
            <div style={{ marginTop: 12, padding: 12, borderRadius: 10, background: "rgba(100,210,255,.06)", border: "1px solid rgba(100,210,255,.15)" }}>
              <div style={{ fontSize: 11, color: "#566", marginBottom: 8, fontWeight: 600 }}>PREDICTION SUMMARY</div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10, marginBottom: 10 }}>
                {[
                  { title: "Timeframe", value: stage.prediction.timeframe },
                  { title: "Damage", value: stage.prediction.damage },
                  { title: "Trend", value: stage.prediction.trend },
                  { title: "Overall", value: rl },
                ].map(item => (
                  <div key={item.title} style={{ fontSize: 10, color: "#c8d8e8" }}>
                    <div style={{ color: "#788", marginBottom: 4 }}>{item.title}</div>
                    <div style={{ color: "#eaf0ff", fontWeight: 700 }}>{item.value}</div>
                  </div>
                ))}
              </div>
              {(stage.prediction.recommendations || []).slice(0, 3).map((rec, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "flex-start", gap: 8, marginBottom: idx < 2 ? 8 : 0 }}>
                  <span style={{ fontSize: 10, fontWeight: 700, color: "#000", background: P_COLOR[rec.priority] || "#64d2ff", padding: "1px 5px", borderRadius: 4 }}>{rec.priority}</span>
                  <span style={{ fontSize: 11, color: "#c8d8e8" }}>{rec.action}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Models used */}
      <div style={{ padding: "6px 16px 10px", display: "flex", gap: 8, flexWrap: "wrap" }}>
        {Object.entries(ml_prediction?.individual_predictions || {}).map(([model, pred]) => (
          <span key={model} style={{ fontSize: 10, padding: "2px 8px", borderRadius: 12,
            background: "rgba(100,210,255,.1)", color: "#64d2ff", border: "1px solid rgba(100,210,255,.2)" }}>
            {model.replace(/_/g, " ")}: <strong>{pred}</strong>
          </span>
        ))}
      </div>
    </div>
  );
}

export default function MultiStage({ result, loading, error }) {
  if (loading) return <Spinner />;
  if (error)   return <div style={{ padding: 24, color: "#ff2d55" }}>Error: {error}</div>;
  if (!result) return (
    <div style={{ padding: 40, textAlign: "center", color: "#3a4a5a" }}>
      <TrendingUp size={48} style={{ marginBottom: 12 }} />
      <div style={{ fontSize: 15 }}>Select threats in the left panel,<br />then click <strong>Run Analysis</strong></div>
    </div>
  );

  const { stages, overall_summary, total_stages } = result;
  const os = overall_summary || {};
  const overallColor = COLOR[os.overall_risk_level] || "#64d2ff";

  return (
    <div style={{ padding: 24, maxWidth: 980 }}>
      {/* Summary Banner */}
      <div style={{ marginBottom: 24, padding: 20, borderRadius: 14,
        background: `linear-gradient(135deg, ${overallColor}18, rgba(6,8,15,.8))`,
        border: `1px solid ${overallColor}44` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16 }}>
          <div>
            <div style={{ fontSize: 11, color: "#566", fontWeight: 600, marginBottom: 4 }}>
              MULTI-STAGE THREAT MODEL — {total_stages} STAGES
            </div>
            <div style={{ fontSize: 28, fontWeight: 800, color: overallColor }}>
              {os.overall_risk_level || "N/A"}
            </div>
            <div style={{ fontSize: 13, color: "#788", marginTop: 4 }}>Overall threat posture</div>
          </div>
          <div style={{ display: "flex", gap: 20, flexWrap: "wrap" }}>
            {[
              { label: "Max Risk", value: (os.max_risk_score || 0).toFixed(2), unit: "/10" },
              { label: "Avg Risk", value: (os.avg_risk_score || 0).toFixed(2), unit: "/10" },
              { label: "Cumulative", value: (os.cumulative_risk || 0).toFixed(2), unit: "/10" },
            ].map(m => (
              <div key={m.label} style={{ textAlign: "center" }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: "#eaf0ff" }}>{m.value}<span style={{ fontSize: 13, color: "#566" }}>{m.unit}</span></div>
                <div style={{ fontSize: 10, color: "#566" }}>{m.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Risk distribution */}
        <div style={{ marginTop: 14, display: "flex", gap: 10, flexWrap: "wrap" }}>
          {Object.entries(os.risk_distribution || {}).map(([level, count]) => (
            <div key={level} style={{ display: "flex", alignItems: "center", gap: 6, padding: "5px 12px",
              borderRadius: 20, background: `${COLOR[level]}22`, border: `1px solid ${COLOR[level]}44` }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: COLOR[level] }} />
              <span style={{ color: COLOR[level], fontSize: 12, fontWeight: 700 }}>{level}: {count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Stage pipeline */}
      <div style={{ fontSize: 13, color: "#566", marginBottom: 16, fontWeight: 600 }}>
        ATTACK CHAIN — STAGE BY STAGE
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {(stages || []).map((s, idx) => (
          <React.Fragment key={s.stage || idx}>
            <StageCard stage={s} />
            {idx < stages.length - 1 && (
              <div style={{ display: "flex", justifyContent: "center", marginBottom: 4 }}>
                <ChevronRight size={20} color="#3a5a7a" style={{ transform: "rotate(90deg)" }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </div>
  );
}
