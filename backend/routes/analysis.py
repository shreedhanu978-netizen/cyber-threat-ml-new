# ─────────────────────────────────────────────────────────────────
#  routes/analysis.py  –  ML-powered analysis endpoints
#  Data source: CSV files via data_store (pandas, no PostgreSQL)
# ─────────────────────────────────────────────────────────────────
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Optional

from utils.data_store import (
    get_threat_by_id, get_control_by_id,
    get_controls_for_threat, get_threats_for_control,
    get_all_controls_list, get_threats_df
)
from ml.risk_model      import predict_risk, batch_predict
from ml.recommender     import recommend_controls, multi_threat_coverage, aggregate_risk
from utils.risk_engine  import predict_threat_meta, probability_to_scale, PRIORITY_META, get_priority

router = APIRouter(prefix="/api/analysis", tags=["Analysis"])

COLOR_MAP = {
    "CRITICAL": "#ff2d55",
    "HIGH":     "#ff9f0a",
    "MEDIUM":   "#ffd60a",
    "LOW":      "#30d158",
}


# ── Pydantic models ───────────────────────────────────────────────
class ThreatToControlsReq(BaseModel):
    threatId: str
    topN: Optional[int] = 5


class ControlToThreatsReq(BaseModel):
    controlId: str


class MultiReq(BaseModel):
    threatIds:  List[str] = []
    controlIds: List[str] = []


# ── Internal helpers ──────────────────────────────────────────────
def _enrich_threat(row: dict) -> dict:
    ctrl_ids = get_controls_for_threat(row["id"])
    ml = predict_risk(
        float(row["weight"]),
        float(row["probability"]),
        int(row["impact_score"]),
        row.get("trend", "STABLE") or "STABLE",
    )
    return {
        "id":              row["id"],
        "name":            row["name"],
        "category":        row["category"],
        "weight":          float(row["weight"]),
        "probability":     float(row["probability"]),
        "probability_0_5": probability_to_scale(float(row["probability"])),
        "impact_label":    row["impact_label"],
        "impact_score":    int(row["impact_score"]),
        "description":     row["description"],
        "trend":           row.get("trend", "STABLE") or "STABLE",
        "mitre_id":        row.get("mitre_id", ""),
        "cve_example":     row.get("cve_example", ""),
        "threat_controls": ctrl_ids,
        "ml_prediction":   ml,
        "risk": {
            "level": ml["risk_level"],
            "score": ml["risk_score"],
            "color": COLOR_MAP.get(ml["risk_level"], "#888"),
        },
    }


def _enrich_control(row: dict) -> dict:
    pm = PRIORITY_META.get(row.get("priority", "P3"), PRIORITY_META["P3"])
    return {
        "id":             row["id"],
        "name":           row["name"],
        "category":       row["category"],
        "effectiveness":  float(row["effectiveness"]),
        "priority":       row["priority"],
        "description":    row["description"],
        "implementation": row["implementation"],
        "cost_tier":      row["cost_tier"],
        "priority_meta":  pm,
    }


# ── MODE 1: Threat → Top-5 Controls ──────────────────────────────
@router.post("/threat-to-controls")
def threat_to_controls(req: ThreatToControlsReq):
    row = get_threat_by_id(req.threatId.upper())
    if not row:
        raise HTTPException(status_code=404, detail=f"Threat '{req.threatId}' not found")

    threat_data = _enrich_threat(row)
    ml_pred     = threat_data["ml_prediction"]

    linked_ctrl_ids = threat_data["threat_controls"]
    all_ctrls_raw   = get_all_controls_list()

    linked_ctrls = [_enrich_control(c) for c in all_ctrls_raw if c["id"] in linked_ctrl_ids]
    all_ctrls    = [_enrich_control(c) for c in all_ctrls_raw]

    # ML-powered recommendation (cosine similarity + priority weighting)
    recs = recommend_controls(threat_data, linked_ctrls, all_ctrls, ml_pred, req.topN or 5)
    for i, r in enumerate(recs):
        r["rank"] = i + 1

    meta = predict_threat_meta(
        float(row["weight"]),
        float(row["probability"]),
        row.get("trend", "STABLE") or "STABLE",
    )

    return {
        "mode":            "THREAT_TO_CONTROLS",
        "threat":          threat_data,
        "ml_analysis":     ml_pred,
        "prediction":      meta,
        "recommendations": recs,
        "meta": {
            "total_controls_available": len(linked_ctrl_ids),
            "returned_top":             len(recs),
            "analysis_model":           "RandomForest + GradientBoosting + KNN",
        },
    }


# ── MODE 2: Control → All Mapped Threats ─────────────────────────
@router.post("/control-to-threats")
def control_to_threats(req: ControlToThreatsReq):
    ctrl_row = get_control_by_id(req.controlId.upper())
    if not ctrl_row:
        raise HTTPException(status_code=404, detail=f"Control '{req.controlId}' not found")

    threat_ids = get_threats_for_control(req.controlId.upper())
    threats_df = get_threats_df()
    matched    = threats_df[threats_df["id"].isin(threat_ids)]

    threats = [_enrich_threat(row) for row in matched.to_dict(orient="records")]
    threats.sort(key=lambda x: x["ml_prediction"]["risk_score"], reverse=True)

    agg = aggregate_risk([t["ml_prediction"] for t in threats])

    return {
        "mode":    "CONTROL_TO_THREATS",
        "control": _enrich_control(ctrl_row),
        "threats": threats,
        "stats": {
            "total_threats":     len(threats),
            "avg_risk_score":    agg.get("avg_risk_score", 0),
            "coverage_score":    round(float(ctrl_row["effectiveness"]) * 100, 1),
            "critical_count":    sum(1 for t in threats if t["risk"]["level"] == "CRITICAL"),
            "high_count":        sum(1 for t in threats if t["risk"]["level"] == "HIGH"),
            "risk_distribution": agg.get("risk_distribution", {}),
        },
    }


# ── MODE 3: Multi-threat + Multi-control Coverage Analysis ────────
@router.post("/multi")
def multi_analysis(req: MultiReq):
    if not req.threatIds and not req.controlIds:
        raise HTTPException(status_code=400, detail="Provide at least one threatId or controlId")

    threats_df  = get_threats_df()
    all_ctrls_raw = get_all_controls_list()

    threat_rows   = threats_df[threats_df["id"].isin([i.upper() for i in req.threatIds])]
    threats       = [_enrich_threat(r) for r in threat_rows.to_dict(orient="records")]

    selected_ctrls = [_enrich_control(c) for c in all_ctrls_raw
                      if c["id"] in [i.upper() for i in req.controlIds]]
    all_ctrls      = [_enrich_control(c) for c in all_ctrls_raw]

    ml_preds = [t["ml_prediction"] for t in threats]
    agg      = aggregate_risk(ml_preds)
    cov      = multi_threat_coverage(threats, selected_ctrls, all_ctrls)

    prio_map = {"P1": 0, "P2": 0, "P3": 0, "P4": 0, "P5": 0}
    for t in threats:
        p = get_priority(t["weight"], t["probability"])
        prio_map[p] = prio_map.get(p, 0) + 1

    return {
        "mode":                 "MULTI_ANALYSIS",
        "threats":              threats,
        "controls":             selected_ctrls,
        "recommended_controls": cov["recommended_controls"],
        "coverage_matrix":      cov["coverage_matrix"],
        "gap_analysis": {
            "uncovered_threats": cov["gaps"],
            "gap_count":         cov["gap_count"],
            "coverage_rate":     cov["coverage_rate"],
        },
        "risk_summary": {
            "avg_risk_score":      agg.get("avg_risk_score", 0),
            "max_risk_score":      agg.get("max_risk_score", 0),
            "avg_probability_0_5": agg.get("avg_probability_0_5", 0),
            "avg_impact_1_5":      agg.get("avg_impact_1_5", 0),
            "overall_risk_level":  agg.get("overall_risk_level", "LOW"),
            "overall_risk_color":  COLOR_MAP.get(agg.get("overall_risk_level", "LOW"), "#888"),
            "risk_distribution":   agg.get("risk_distribution", {}),
            "priority_breakdown":  prio_map,
            "critical_count":      agg.get("risk_distribution", {}).get("CRITICAL", 0),
        },
        "meta": {
            "threats_analyzed":   len(threats),
            "controls_evaluated": len(selected_ctrls),
            "analysis_model":     "Ensemble (RF + GB + KNN) + Coverage Scoring",
        },
    }


# ── MODE 4: Multi-stage Threat Modeling ──────────────────────────
class StageReq(BaseModel):
    stages: List[str]      # list of threat IDs in order
    topControlsPerStage: Optional[int] = 3


@router.post("/multi-stage")
def multi_stage_analysis(req: StageReq):
    """
    Runs N-stage threat modeling pipeline.
    Each stage: threat → ML scoring → top controls → cumulative risk.
    """
    if not req.stages:
        raise HTTPException(status_code=400, detail="Provide at least one stage threat ID")

    threats_df    = get_threats_df()
    all_ctrls_raw = get_all_controls_list()
    all_ctrls     = [_enrich_control(c) for c in all_ctrls_raw]

    stages_output   = []
    cumulative_score = 0.0

    for stage_num, tid in enumerate(req.stages, start=1):
        row = threats_df[threats_df["id"] == tid.upper()]
        if row.empty:
            stages_output.append({
                "stage":    stage_num,
                "threat_id": tid,
                "error":    f"Threat '{tid}' not found in CSV",
            })
            continue

        threat_data = _enrich_threat(row.iloc[0].to_dict())
        ml_pred     = threat_data["ml_prediction"]
        prediction  = predict_threat_meta(
            float(threat_data["weight"]),
            float(threat_data["probability"]),
            threat_data["trend"],
        )

        linked_ctrl_ids = threat_data["threat_controls"]
        linked_ctrls    = [c for c in all_ctrls if c["id"] in linked_ctrl_ids]

        recs = recommend_controls(
            threat_data, linked_ctrls, all_ctrls, ml_pred,
            req.topControlsPerStage or 3
        )
        for i, r in enumerate(recs):
            r["rank"] = i + 1

        cumulative_score = min(10.0, cumulative_score + ml_pred["risk_score"] * 0.3)

        stages_output.append({
            "stage":              stage_num,
            "threat":             threat_data,
            "ml_prediction":      ml_pred,
            "prediction":         prediction,
            "top_controls":       recs,
            "cumulative_risk":    round(cumulative_score, 2),
            "stage_risk_color":   COLOR_MAP.get(ml_pred["risk_level"], "#888"),
        })

    overall_ml_preds = [s["ml_prediction"] for s in stages_output if "ml_prediction" in s]
    agg = aggregate_risk(overall_ml_preds) if overall_ml_preds else {}

    return {
        "mode":           "MULTI_STAGE",
        "total_stages":   len(req.stages),
        "stages":         stages_output,
        "overall_summary": {
            "avg_risk_score":     agg.get("avg_risk_score", 0),
            "max_risk_score":     agg.get("max_risk_score", 0),
            "overall_risk_level": agg.get("overall_risk_level", "LOW"),
            "overall_risk_color": COLOR_MAP.get(agg.get("overall_risk_level", "LOW"), "#888"),
            "cumulative_risk":    round(cumulative_score, 2),
            "risk_distribution":  agg.get("risk_distribution", {}),
        },
    }
