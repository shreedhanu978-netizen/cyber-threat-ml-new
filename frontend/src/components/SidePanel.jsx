// ─────────────────────────────────────────────────────────────────
//  components/SidePanel.jsx  –  MODIFIED with + buttons for multi-select
// ─────────────────────────────────────────────────────────────────
import React, { useState } from "react";
import { Target, Layers, GitMerge, Zap, Plus, X, Search } from "lucide-react";
import { SOC } from "./Primitives";
import { CAT_COLORS } from "../utils/riskEngine";

const MODES = [
  { id:"T2C",   icon:<Target   size={13}/>, label:"Threat → Controls" },
  { id:"C2T",   icon:<Layers   size={13}/>, label:"Control → Threats" },
  { id:"MULTI", icon:<GitMerge size={13}/>, label:"Multi Analysis"    },
  { id:"STAGE", icon:<Zap      size={13}/>, label:"Multi-Stage Model"  },
];

const RISK_LEGEND = [
  { l:"CRITICAL", c:"#ff2d55", r:"≥ 7.5" },
  { l:"HIGH",     c:"#ff9f0a", r:"≥ 5.5" },
  { l:"MEDIUM",   c:"#ffd60a", r:"≥ 3.5" },
  { l:"LOW",      c:"#30d158", r:"< 3.5"  },
];

// ── Plus-style selector for multi mode ──────────────────────────
function PlusSelector({ label, items, selected, onChange, badgeColor = "#00d4ff" }) {
  const [open, setOpen] = useState(false);
  const [q,    setQ]    = useState("");
  const filtered = (items || []).filter(i =>
     (i?.name || "").toLowerCase().includes(q.toLowerCase()) ||
     (i?.id || "").toLowerCase().includes(q.toLowerCase())
  );
  const toggle = id =>
    onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);

  return (
    <div style={{ position:"relative" }}>
      <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted,
        letterSpacing:2, marginBottom:6 }}>
        {label} ({selected.length})
      </div>

      {/* Tags row */}
      {selected.length > 0 && (
        <div style={{ display:"flex", flexWrap:"wrap", gap:4, marginBottom:6 }}>
          {selected.map(id => {
            const item = items.find(i => i.id === id);
            return item ? (
              <span key={id} style={{
                fontFamily:SOC.fontMono, fontSize:9,
                padding:"3px 7px", background:"#1a2c4e",
                borderRadius:3, color:badgeColor,
                display:"flex", alignItems:"center", gap:4, border:`1px solid ${badgeColor}40`,
              }}>
                {item.id}
                <X size={8} style={{ cursor:"pointer" }}
                  onClick={() => toggle(id)} />
              </span>
            ) : null;
          })}
        </div>
      )}

      {/* Plus button */}
      <div
        onClick={() => setOpen(p => !p)}
        style={{
          display:"flex", alignItems:"center", justifyContent:"center", gap:6,
          padding:"8px 12px", borderRadius:4, cursor:"pointer",
          fontFamily:SOC.fontMono, fontSize:11,
          background: open ? `${badgeColor}18` : SOC.panel,
          border: `1px dashed ${open ? badgeColor : SOC.panelBorder}`,
          color: open ? badgeColor : SOC.textMuted,
          transition:"all .2s",
        }}
      >
        <Plus size={12} />
        Add {label.toLowerCase()}
      </div>

      {/* Dropdown */}
      {open && (
        <div style={{
          position:"absolute", zIndex:300, top:"100%", left:0, right:0,
          marginTop:4, background:"#0d1f3c",
          border:`1px solid ${SOC.panelBorder}`,
          borderRadius:4, maxHeight:220, overflowY:"auto", boxShadow:"0 8px 32px rgba(0,0,0,.6)",
        }}>
          <div style={{ padding:"7px 10px", borderBottom:`1px solid ${SOC.panelBorder}`,
            display:"flex", alignItems:"center", gap:6 }}>
            <Search size={11} color={SOC.textMuted} />
            <input
              autoFocus
              value={q}
              onChange={e => setQ(e.target.value)}
              placeholder="Search…"
              style={{ background:"transparent", border:"none", outline:"none",
                fontFamily:SOC.fontMono, fontSize:11, color:"#e0eeff", width:"100%" }}
            />
          </div>
          {filtered.length === 0 && (
            <div style={{ padding:12, fontFamily:SOC.fontMono, fontSize:10,
              color:SOC.textMuted, textAlign:"center" }}>No results</div>
          )}
          {filtered.map(item => (
            <div
              key={item.id}
              onClick={() => toggle(item.id)}
              style={{
                padding:"7px 12px", cursor:"pointer",
                display:"flex", alignItems:"center", gap:8,
                borderBottom:`1px solid ${SOC.panelBorder}22`,
                background: selected.includes(item.id) ? "#1a2c4e" : "transparent",
                transition:"background .12s",
              }}
            >
              <div style={{ width:10, height:10, borderRadius:2, flexShrink:0,
                border:`1px solid ${SOC.panelBorder}`,
                background: selected.includes(item.id) ? badgeColor : "transparent" }} />
              <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>{item.id}</span>
              <span style={{ fontFamily:SOC.fontBody, fontSize:11, color:"#c8d8e8" }}>
                {item.name.length > 28 ? item.name.slice(0, 28)+"…" : item.name}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main SidePanel ────────────────────────────────────────────────
export default function SidePanel({
  mode, setMode,
  threats = [], controls = [],
  dataLoading = false, dataError = null,
  selThreat, setSelThreat,
  selControl, setSelControl,
  selThreats = [], setSelThreats,
  selControls = [], setSelControls,
  topN, setTopN,
  onAnalyze,

  stageList = [],
  setStageList = () => {},
}) {
  const cats = [...new Set((threats || []).map(t => t.category))];

  return (
    <div style={{ background:"#08101e", borderRight:`1px solid ${SOC.panelBorder}`,
      padding:20, display:"flex", flexDirection:"column", gap:16, overflowY:"auto" }}>

      {/* Mode selector */}
      <div>
        <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:8 }}>
          ANALYSIS MODE
        </div>
        {MODES.map(m => (
          <div key={m.id} onClick={() => setMode(m.id)} style={{
            display:"flex", alignItems:"center", gap:10,
            padding:"10px 14px", marginBottom:4, borderRadius:4, cursor:"pointer",
            background: mode===m.id ? `${SOC.accent}18` : "transparent",
            border:     mode===m.id ? `1px solid ${SOC.accent}60` : `1px solid transparent`,
            transition:"all .2s",
          }}>
            <span style={{ color: mode===m.id ? SOC.accent : SOC.textMuted }}>{m.icon}</span>
            <span style={{ fontFamily:SOC.fontMono, fontSize:11, color: mode===m.id ? SOC.accent : SOC.textMuted }}>
              {m.label}
            </span>
          </div>
        ))}
      </div>


      {dataError && (
        <div style={{ padding:12, border:`1px solid ${SOC.panelBorder}`, borderRadius:4,
          background:"#2b1022", color:"#ff8787", fontFamily:SOC.fontMono, fontSize:10, lineHeight:1.5 }}>
          Unable to load threat/control data. Confirm the backend is running on <strong>http://localhost:8000</strong>.
          <div style={{ marginTop:6, color:"#ffc9c9", fontSize:9 }}>{dataError}</div>
        </div>
      )}
      {dataLoading && !dataError && (
        <div style={{ padding:12, border:`1px solid ${SOC.panelBorder}`, borderRadius:4,
          background:"#091526", color:"#9ecbff", fontFamily:SOC.fontMono, fontSize:10, lineHeight:1.5 }}>
          Loading threats and controls...
        </div>
      )}

      {/* ── STAGE ── */}
      {mode === "STAGE" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:4 }}>
            BUILD ATTACK CHAIN (ordered)
          </div>
          <PlusSelector
            label="STAGE THREATS"
            items={threats || []}
            selected={stageList}
            onChange={setStageList}
            badgeColor="#a78bfa"
          />
          <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:"#566", marginTop:-6 }}>
            Order matters — threats run sequentially
          </div>
          <div
            onClick={onAnalyze}
            style={{
              padding:12, textAlign:"center", borderRadius:4, cursor:"pointer",
              fontFamily:"'Orbitron',monospace", fontSize:12, letterSpacing:2,
              background:"rgba(167,139,250,.15)", color:"#a78bfa",
              border:"1px solid #a78bfa", transition:"all .2s",
              marginTop:4,
            }}
          >
            <Zap size={12} style={{ marginRight:6, verticalAlign:"middle" }} />
            RUN STAGE ANALYSIS
          </div>
        </div>
      )}
      <div style={{ height:1, background:SOC.panelBorder }} />

      {/* ── T2C ── */}
      {mode === "T2C" && (
        <div style={{ display:"flex", flexDirection:"column", gap:12 }}>
          <div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>
              SELECT THREAT
            </div>
            <select
              value={selThreat}
              onChange={e => setSelThreat(e.target.value)}
              style={{ width:"100%", background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
                color: selThreat ? "#e0eeff" : SOC.textMuted,
                fontFamily:SOC.fontMono, fontSize:11,
                padding:"8px 10px", borderRadius:4, outline:"none" }}
            >
              <option value="" disabled>
            {dataLoading ? "Loading..." : threats.length === 0 ? "No threats available" : "— Select threat —"}
          </option>
              {(threats || []).map(t => (
                <option key={t.id} value={t.id}>{t.id} · {t.name}</option>
              ))}
            </select>
          </div>
          <div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>
              TOP CONTROLS
            </div>
            <div style={{ display:"flex", gap:6 }}>
              {[3, 5].map(n => (
                <div key={n} onClick={() => setTopN(n)} style={{
                  flex:1, padding:8, textAlign:"center", borderRadius:4, cursor:"pointer",
                  fontFamily:"'Orbitron',monospace", fontSize:12,
                  background: topN===n ? `${SOC.accent}20` : SOC.panel,
                  color:      topN===n ? SOC.accent : SOC.textMuted,
                  border:     topN===n ? `1px solid ${SOC.accent}` : `1px solid ${SOC.panelBorder}`,
                  transition:"all .2s",
                }}>TOP {n}</div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── C2T ── */}
      {mode === "C2T" && (
        <div>
          <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:6 }}>
            SELECT CONTROL
          </div>
          <select
            value={selControl}
            onChange={e => setSelControl(e.target.value)}
            style={{ width:"100%", background:SOC.panel, border:`1px solid ${SOC.panelBorder}`,
              color: selControl ? "#e0eeff" : SOC.textMuted,
              fontFamily:SOC.fontMono, fontSize:11,
              padding:"8px 10px", borderRadius:4, outline:"none" }}
          >
          <option value="" disabled>
            {dataLoading ? "Loading..." : controls.length === 0 ? "No controls available" : "— Select control —"}
          </option>
            {(controls || []).map(c => (
              <option key={c.id} value={c.id}>{c.id} · {c.name}</option>
            ))}
          </select>
        </div>
      )}

      {/* ── MULTI ── */}
      {mode === "MULTI" && (
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <PlusSelector
            label="THREATS"
            items={threats || []}
            selected={selThreats}
            onChange={setSelThreats}
            badgeColor="#ff2d55"
          />
          <PlusSelector
            label="CONTROLS"
            items={controls || []}
            selected={selControls}
            onChange={setSelControls}
            badgeColor="#30d158"
          />
          <div
            onClick={onAnalyze}
            style={{
              padding:12, textAlign:"center", borderRadius:4, cursor:"pointer",
              fontFamily:"'Orbitron',monospace", fontSize:12, letterSpacing:2,
              background:`${SOC.accent}20`, color:SOC.accent,
              border:`1px solid ${SOC.accent}`, transition:"all .2s",
              marginTop:4,
            }}
          >
            <Zap size={12} style={{ marginRight:6, verticalAlign:"middle" }} />
            RUN ML ANALYSIS
          </div>
        </div>
      )}

      <div style={{ height:1, background:SOC.panelBorder }} />

      {/* Category breakdown */}
      <div>
        <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:8 }}>
          THREAT CATEGORIES
        </div>
        {cats.map(cat => (
          <div key={cat} style={{ display:"flex", alignItems:"center", gap:8, padding:"4px 0" }}>
            <div style={{ width:6, height:6, borderRadius:"50%",
              background:CAT_COLORS[cat] || "#888", flexShrink:0 }} />
            <span style={{ fontFamily:SOC.fontMono, fontSize:10, color:SOC.textMuted, flex:1 }}>{cat}</span>
            <span style={{ fontFamily:"'Orbitron',monospace", fontSize:10, color:CAT_COLORS[cat]||"#888" }}>
              {(threats||[]).filter(t => t.category===cat).length}
            </span>
          </div>
        ))}
      </div>

      {/* Risk legend */}
      <div style={{ marginTop:"auto", padding:12, background:"#040a14",
        border:`1px solid ${SOC.panelBorder}`, borderRadius:4 }}>
        <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2, marginBottom:8 }}>
          RISK SCORE LEGEND
        </div>
        {RISK_LEGEND.map(r => (
          <div key={r.l} style={{ display:"flex", alignItems:"center", gap:8, marginBottom:5 }}>
            <div style={{ width:3, height:14, background:r.c, borderRadius:2, flexShrink:0 }} />
            <span style={{ fontFamily:SOC.fontMono, fontSize:10, color:r.c, flex:1 }}>{r.l}</span>
            <span style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted }}>{r.r}</span>
          </div>
        ))}
        <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted,
          marginTop:8, borderTop:`1px solid ${SOC.panelBorder}`, paddingTop:6 }}>
          Prob: 0–5 · Impact: 1–5 · Score: 1–10
        </div>
      </div>
    </div>
  );
}
