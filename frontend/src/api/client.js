// ─────────────────────────────────────────────────────────────────
//  api/client.js  –  Axios wrapper → FastAPI backend (port 8000)
//  Backend uses CSV files — no database required
// ─────────────────────────────────────────────────────────────────
import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  timeout: 30000,
});

// ── Threats ───────────────────────────────────────────────────────
export const fetchThreats     = (params = {}) => api.get("/threats/",              { params }).then(r => r.data);
export const fetchThreat      = (id)           => api.get(`/threats/${id}`).then(r => r.data);
export const fetchThreatStats = ()             => api.get("/threats/stats/summary").then(r => r.data);
export const fetchCategories  = ()             => api.get("/threats/categories/list").then(r => r.data);

// ── Controls ──────────────────────────────────────────────────────
export const fetchControls     = (params = {}) => api.get("/controls/",             { params }).then(r => r.data);
export const fetchControl      = (id)           => api.get(`/controls/${id}`).then(r => r.data);
export const fetchControlStats = ()             => api.get("/controls/stats/summary").then(r => r.data);

// ── Analysis ──────────────────────────────────────────────────────
export const analyzeThreatToControls = (threatId, topN = 5) =>
  api.post("/analysis/threat-to-controls", { threatId, topN }).then(r => r.data);

export const analyzeControlToThreats = (controlId) =>
  api.post("/analysis/control-to-threats", { controlId }).then(r => r.data);

export const analyzeMulti = (threatIds = [], controlIds = []) =>
  api.post("/analysis/multi", { threatIds, controlIds }).then(r => r.data);

// ── Multi-stage threat modeling ───────────────────────────────────
export const analyzeMultiStage = (stages = [], topControlsPerStage = 3) =>
  api.post("/analysis/multi-stage", { stages, topControlsPerStage }).then(r => r.data);

// ── Utilities ─────────────────────────────────────────────────────
export const checkHealth  = () => api.get("/health").then(r => r.data);
export const reloadData   = () => api.post("/data/reload").then(r => r.data);

export default api;
