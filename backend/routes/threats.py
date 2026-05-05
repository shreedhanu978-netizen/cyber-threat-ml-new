# ─────────────────────────────────────────────────────────────────
#  routes/threats.py  –  /api/threats endpoints
#  Data source: threats.csv + mappings.csv  (pandas, no PostgreSQL)
# ─────────────────────────────────────────────────────────────────
from fastapi import APIRouter, Query, HTTPException
from utils.data_store import (
    get_threats_df, get_threat_by_id, get_threat_categories,
    get_controls_for_threat
)
from ml.risk_model      import predict_risk, score_to_label
from utils.risk_engine  import probability_to_scale, PRIORITY_META

router = APIRouter(prefix="/api/threats", tags=["Threats"])

COLOR_MAP = {
    "CRITICAL": "#ff2d55",
    "HIGH":     "#ff9f0a",
    "MEDIUM":   "#ffd60a",
    "LOW":      "#30d158",
}


def _serialize(row: dict) -> dict:
    """Enrich a threat row with ML prediction and control mapping."""
    ctrl_ids = get_controls_for_threat(row["id"])
    ml = predict_risk(
        float(row["weight"]),
        float(row["probability"]),
        int(row["impact_score"]),
        row.get("trend", "STABLE") or "STABLE",
    )
    return {
        "id":               row["id"],
        "name":             row["name"],
        "category":         row["category"],
        "weight":           float(row["weight"]),
        "probability":      float(row["probability"]),
        "probability_0_5":  probability_to_scale(float(row["probability"])),
        "impact_label":     row["impact_label"],
        "impact_score":     int(row["impact_score"]),
        "description":      row["description"],
        "attack_vector":    row["attack_vector"],
        "cve_example":      row["cve_example"],
        "mitre_id":         row["mitre_id"],
        "trend":            row["trend"],
        "controls":         ctrl_ids,
        "ml_prediction":    ml,
        "risk": {
            "level": ml["risk_level"],
            "score": ml["risk_score"],
            "color": COLOR_MAP.get(ml["risk_level"], "#888"),
        },
    }


def _serialize_list(row: dict) -> dict:
    """Return lightweight threat data for list lookups."""
    return {
        "id":       row["id"],
        "name":     row["name"],
        "category": row["category"],
        "trend":    row.get("trend", "STABLE") or "STABLE",
    }


@router.get("/")
def list_threats(
    category: str = Query(None),
    risk:     str = Query(None),
    search:   str = Query(None),
):
    df = get_threats_df()

    if category:
        df = df[df["category"].str.contains(category, case=False, na=False)]
    if search:
        mask = (
            df["name"].str.contains(search, case=False, na=False) |
            df["id"].str.contains(search, case=False, na=False) |
            df["description"].str.contains(search, case=False, na=False)
        )
        df = df[mask]

    rows = df.to_dict(orient="records")
    result = [_serialize_list(row) for row in rows]

    if risk:
        risk = risk.upper()
        result = [
            r for r, row in zip(result, rows)
            if score_to_label(float(row["weight"]) * float(row["probability"])) == risk
        ]

    return {"count": len(result), "threats": result}


@router.get("/stats/summary")
def threat_stats():
    df = get_threats_df()
    by_risk = {"CRITICAL": 0, "HIGH": 0, "MEDIUM": 0, "LOW": 0}
    by_cat:  dict = {}
    by_trend: dict = {}

    for row in df.to_dict(orient="records"):
        lv = score_to_label(float(row["weight"]) * float(row["probability"]))
        by_risk[lv] = by_risk.get(lv, 0) + 1
        cat = row["category"]
        by_cat[cat] = by_cat.get(cat, 0) + 1
        trend = row.get("trend", "STABLE") or "STABLE"
        by_trend[trend] = by_trend.get(trend, 0) + 1

    return {
        "total":       len(df),
        "byRisk":      by_risk,
        "byCategory":  by_cat,
        "byTrend":     by_trend,
    }


@router.get("/categories/list")
def categories():
    return {"categories": get_threat_categories()}


@router.get("/{threat_id}")
def get_threat(threat_id: str):
    row = get_threat_by_id(threat_id.upper())
    if not row:
        raise HTTPException(status_code=404, detail=f"Threat '{threat_id}' not found")
    return _serialize(row)
