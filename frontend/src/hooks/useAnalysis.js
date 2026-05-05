// ─────────────────────────────────────────────────────────────────
//  hooks/useAnalysis.js  –  React hooks for all analysis modes
//  Connects React UI → FastAPI ML backend (CSV-powered)
// ─────────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from "react";
import {
  fetchThreats, fetchControls,
  analyzeThreatToControls,
  analyzeControlToThreats,
  analyzeMulti,
  analyzeMultiStage,
} from "../api/client";

// ── Load all threats + controls on mount ──────────────────────────
export function useThreatsAndControls() {
  const [threats,  setThreats]  = useState([]);
  const [controls, setControls] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [t, c] = await Promise.all([
          fetchThreats(),
          fetchControls()
        ]);

        console.log("RAW Threat API:", t);
        console.log("RAW Control API:", c);

        const threatData  = t?.threats  || [];
        const controlData = c?.controls || [];

        console.log("Extracted threats:", threatData.length);
        console.log("Extracted controls:", controlData.length);

        setThreats(threatData);
        setControls(controlData);

      } catch (e) {
        console.error("Fetch error:", e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  return { threats, controls, loading, error };
}
// ── Mode 1: Threat → Top Controls ────────────────────────────────
export function useThreatToControls() {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const analyze = useCallback(async (threatId, topN = 5) => {
    if (!threatId) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeThreatToControls(threatId, topN);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}

// ── Mode 2: Control → Mapped Threats ─────────────────────────────
export function useControlToThreats() {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const analyze = useCallback(async (controlId) => {
    if (!controlId) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeControlToThreats(controlId);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}

// ── Mode 3: Multi Threat + Control Analysis ───────────────────────
export function useMultiAnalysis() {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const analyze = useCallback(async (threatIds, controlIds) => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeMulti(threatIds, controlIds);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}

// ── Mode 4: Multi-Stage Threat Modeling ──────────────────────────
export function useMultiStage() {
  const [result,  setResult]  = useState(null);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const analyze = useCallback(async (stages, topControlsPerStage = 3) => {
    if (!stages || stages.length === 0) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeMultiStage(stages, topControlsPerStage);
      setResult(data);
    } catch (e) {
      setError(e.response?.data?.detail || e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  return { result, loading, error, analyze };
}
