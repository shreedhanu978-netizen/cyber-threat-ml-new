// ─────────────────────────────────────────────────────────────────
//  App.jsx  –  Root component: all analysis modes
//  Modes: T2C | C2T | MULTI | STAGE
// ─────────────────────────────────────────────────────────────────
import React, { useState, useEffect } from "react";
import Header           from "./components/Header";
import SidePanel        from "./components/SidePanel";
import ThreatToControls from "./components/ThreatToControls";
import ControlToThreats from "./components/ControlToThreats";
import MultiAnalysis    from "./components/MultiAnalysis";
import MultiStage       from "./components/MultiStage";
import { ScanLine }     from "./components/Primitives";
import {
  useThreatsAndControls,
  useThreatToControls,
  useControlToThreats,
  useMultiAnalysis,
  useMultiStage,
} from "./hooks/useAnalysis";
import { fetchThreatStats, fetchControlStats, reloadData } from "./api/client";

export default function App() {
  const { threats, controls, loading: dataLoading, error: dataError } = useThreatsAndControls();
  const [threatStats,  setThreatStats]  = useState(null);
  const [controlStats, setControlStats] = useState(null);
  const [reloadMsg,    setReloadMsg]    = useState(null);

  useEffect(() => {
    fetchThreatStats().then(setThreatStats).catch(() => {});
    fetchControlStats().then(setControlStats).catch(() => {});
  }, []);

  const [mode,        setMode]        = useState("T2C");
  const [selThreat,   setSelThreat]   = useState("");
  const [selControl,  setSelControl]  = useState("");
  const [selThreats,  setSelThreats]  = useState([]);
  const [selControls, setSelControls] = useState([]);
  const [stageList,   setStageList]   = useState([]);
  const [topN,        setTopN]        = useState(5);

  const t2c   = useThreatToControls();
  const c2t   = useControlToThreats();
  const multi = useMultiAnalysis();
  const stage = useMultiStage();

  useEffect(() => {
    if (mode === "T2C" && selThreat) t2c.analyze(selThreat, topN);
  }, [mode, selThreat, topN]); // eslint-disable-line

  useEffect(() => {
    if (mode === "C2T" && selControl) c2t.analyze(selControl);
  }, [mode, selControl]); // eslint-disable-line

  const handleModeChange = (m) => {
    setMode(m);
    setSelThreat(""); setSelControl("");
    setSelThreats([]); setSelControls([]);
    setStageList([]);
  };

  const handleReload = async () => {
    try {
      await reloadData();
      setReloadMsg("✓ CSV data reloaded");
      setTimeout(() => setReloadMsg(null), 3000);
    } catch {
      setReloadMsg("✗ Reload failed");
      setTimeout(() => setReloadMsg(null), 3000);
    }
  };

  return (
    <div style={{ fontFamily: "'Exo 2',sans-serif", background: "#06080f", minHeight: "100vh", color: "#c8d8e8" }}>
      <Header
        threatStats={threatStats}
        controlStats={controlStats}
        onReload={handleReload}
        reloadMsg={reloadMsg}
      />
      <div className="soc-layout">
        <SidePanel
          mode={mode}               setMode={handleModeChange}
          threats={threats}         controls={controls}
          dataLoading={dataLoading} dataError={dataError}
          selThreat={selThreat}     setSelThreat={setSelThreat}
          selControl={selControl}   setSelControl={setSelControl}
          selThreats={selThreats}   setSelThreats={setSelThreats}
          selControls={selControls} setSelControls={setSelControls}
          stageList={stageList}     setStageList={setStageList}
          topN={topN}               setTopN={setTopN}
          onAnalyze={() => {
            if (mode === "MULTI") multi.analyze(selThreats, selControls);
            if (mode === "STAGE") stage.analyze(stageList, 3);
          }}
        />
        <div style={{ overflow: "auto", position: "relative" }}>
          <ScanLine />
          {mode === "T2C"   && <ThreatToControls result={t2c.result}   loading={t2c.loading}   error={t2c.error}   />}
          {mode === "C2T"   && <ControlToThreats result={c2t.result}   loading={c2t.loading}   error={c2t.error}   />}
          {mode === "MULTI" && <MultiAnalysis    result={multi.result} loading={multi.loading} error={multi.error} />}
          {mode === "STAGE" && <MultiStage       result={stage.result} loading={stage.loading} error={stage.error} />}
        </div>
      </div>
    </div>
  );
}
