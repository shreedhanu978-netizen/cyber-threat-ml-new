# ─────────────────────────────────────────────────────────────────
#  routes/controls.py  –  /api/controls endpoints
#  Data source: controls.csv + mappings.csv  (pandas, no PostgreSQL)
# ─────────────────────────────────────────────────────────────────
from fastapi import APIRouter, Query, HTTPException
from utils.data_store import (
    get_controls_df, get_control_by_id, get_control_categories,
    get_threats_for_control
)
from utils.risk_engine import PRIORITY_META

router = APIRouter(prefix="/api/controls", tags=["Controls"])


def _serialize(row: dict) -> dict:
    pm = PRIORITY_META.get(row.get("priority", "P3"), PRIORITY_META["P3"])
    threat_ids = get_threats_for_control(row["id"])
    return {
        "id":             row["id"],
        "name":           row["name"],
        "category":       row["category"],
        "effectiveness":  float(row["effectiveness"]),
        "priority":       row["priority"],
        "description":    row["description"],
        "implementation": row["implementation"],
        "cost_tier":      row["cost_tier"],
        "threat_count":   len(threat_ids),
        "priority_meta":  pm,
    }


@router.get("/")
def list_controls(
    category: str = Query(None),
    priority: str = Query(None),
    search:   str = Query(None),
):
    df = get_controls_df()

    if category:
        df = df[df["category"].str.contains(category, case=False, na=False)]
    if priority:
        df = df[df["priority"].str.upper() == priority.upper()]
    if search:
        mask = (
            df["name"].str.contains(search, case=False, na=False) |
            df["id"].str.contains(search, case=False, na=False) |
            df["description"].str.contains(search, case=False, na=False)
        )
        df = df[mask]

    result = [_serialize(row) for row in df.to_dict(orient="records")]
    return {"count": len(result), "controls": result}


@router.get("/stats/summary")
def control_stats():
    df = get_controls_df()
    by_priority: dict = {}
    by_category: dict = {}
    by_cost:     dict = {}

    for row in df.to_dict(orient="records"):
        p = row.get("priority", "P3")
        by_priority[p] = by_priority.get(p, 0) + 1
        c = row["category"]
        by_category[c] = by_category.get(c, 0) + 1
        ct = row.get("cost_tier", "medium")
        by_cost[ct] = by_cost.get(ct, 0) + 1

    return {
        "total":       len(df),
        "byPriority":  by_priority,
        "byCategory":  by_category,
        "byCost":      by_cost,
    }


@router.get("/categories/list")
def categories():
    return {"categories": get_control_categories()}


@router.get("/{control_id}")
def get_control(control_id: str):
    row = get_control_by_id(control_id.upper())
    if not row:
        raise HTTPException(status_code=404, detail=f"Control '{control_id}' not found")
    return _serialize(row)
