import React, { useState, useEffect } from "react";
import { Shield, Activity, Lock, AlertTriangle, Eye, RefreshCw } from "lucide-react";
import { SOC, StatPill } from "./Primitives";

export default function Header({ threatStats, controlStats, onReload, reloadMsg }) {
  const [time, setTime] = useState(new Date().toLocaleTimeString("en-US",{hour12:false}));
  useEffect(() => {
    const t = setInterval(() => setTime(new Date().toLocaleTimeString("en-US",{hour12:false})), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div style={{
      background:SOC.panel, borderBottom:`1px solid ${SOC.panelBorder}`,
      padding:"10px 24px", display:"flex", alignItems:"center",
      justifyContent:"space-between", zIndex:10, flexWrap:"wrap", gap:10,
    }}>
      <div style={{ display:"flex", alignItems:"center", gap:16 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <Shield size={22} color={SOC.accent} style={{ filter:`drop-shadow(0 0 6px ${SOC.accent})` }} />
          <div>
            <div style={{ fontFamily:SOC.fontHead, fontSize:14, fontWeight:900, color:SOC.accent, letterSpacing:3, textShadow:`0 0 10px ${SOC.accent}88` }}>
              THREAT INTEL
            </div>
            <div style={{ fontFamily:SOC.fontMono, fontSize:9, color:SOC.textMuted, letterSpacing:2 }}>
              ML CONTROL SYSTEM · CSV-BASED · 300 THREATS · 300 CONTROLS
            </div>
          </div>
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
        <StatPill icon={<Activity size={12}/>}     label="THREATS"  value={threatStats?.total||300}  color={SOC.accent} />
        <StatPill icon={<Lock size={12}/>}          label="CONTROLS" value={controlStats?.total||300} color="#30d158"    />
        <StatPill icon={<AlertTriangle size={12}/>} label="CRITICAL" value={threatStats?.byRisk?.CRITICAL||0} color="#ff2d55" />
        <StatPill icon={<Eye size={12}/>}           label="HIGH"     value={threatStats?.byRisk?.HIGH||0}     color="#ff9f0a" />

        {/* Data reload button */}
        <button
          onClick={onReload}
          title="Reload CSV data (after editing Excel files)"
          style={{
            display:"flex", alignItems:"center", gap:5, padding:"6px 12px",
            background: reloadMsg ? (reloadMsg.startsWith("✓") ? "rgba(48,209,88,.15)" : "rgba(255,45,85,.15)") : "#0a1628",
            border:`1px solid ${reloadMsg ? (reloadMsg.startsWith("✓") ? "#30d158" : "#ff2d55") : SOC.panelBorder}`,
            borderRadius:4, cursor:"pointer", fontFamily:SOC.fontMono, fontSize:11,
            color: reloadMsg ? (reloadMsg.startsWith("✓") ? "#30d158" : "#ff2d55") : SOC.textMuted,
            transition:"all .3s",
          }}
        >
          <RefreshCw size={12} />
          {reloadMsg || "RELOAD CSV"}
        </button>

        <div style={{
          fontFamily:SOC.fontMono, fontSize:12, color:SOC.textMuted,
          padding:"6px 14px", background:"#0a1628",
          borderRadius:4, border:`1px solid ${SOC.panelBorder}`,
        }}>
          <span className="blink" style={{ color:SOC.accent }}>●</span> {time} UTC
        </div>
      </div>
    </div>
  );
}
