# ─────────────────────────────────────────────────────────────────
#  ml/recommender.py  –  Control recommendation engine
#  Uses: cosine similarity + priority weighting + coverage scoring
# ─────────────────────────────────────────────────────────────────
import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from sklearn.preprocessing   import StandardScaler

PRIORITY_WEIGHT = {"P1": 1.0, "P2": 0.85, "P3": 0.70, "P4": 0.55, "P5": 0.40}
RISK_WEIGHT     = {"CRITICAL": 1.0, "HIGH": 0.80, "MEDIUM": 0.60, "LOW": 0.40}


# ── Feature vector for a control ─────────────────────────────────
def _control_vector(ctrl: dict) -> np.ndarray:
    pw = PRIORITY_WEIGHT.get(ctrl.get("priority", "P3"), 0.70)
    return np.array([
        float(ctrl.get("effectiveness", 0.7)),
        pw,
        float(ctrl.get("threat_count", 0)) / 20.0,   # normalised
    ])


# ── Feature vector for a threat ──────────────────────────────────
def _threat_vector(threat: dict, ml_pred: dict) -> np.ndarray:
    rw = RISK_WEIGHT.get(ml_pred.get("risk_level", "MEDIUM"), 0.60)
    return np.array([
        float(threat.get("weight", 5)) / 10.0,
        float(threat.get("probability", 0.5)),
        rw,
    ])


# ── Recommend top-N controls for a single threat ─────────────────
def recommend_controls(threat: dict, linked_controls: list,
                       all_controls: list, ml_pred: dict,
                       top_n: int = 5) -> list:
    """
    Ranks controls by:
      score = effectiveness * priority_weight * 0.5
            + cosine_sim(threat_vec, ctrl_vec) * 0.3
            + is_directly_linked * 0.2
    """
    if not all_controls:
        return []

    linked_ids  = {c["id"] for c in linked_controls}
    t_vec       = _threat_vector(threat, ml_pred).reshape(1, -1)
    scored      = []

    for ctrl in all_controls:
        c_vec        = _control_vector(ctrl).reshape(1, -1)
        sim          = float(cosine_similarity(t_vec, c_vec)[0][0])
        eff          = float(ctrl.get("effectiveness", 0.7))
        pw           = PRIORITY_WEIGHT.get(ctrl.get("priority", "P3"), 0.70)
        linked_bonus = 0.2 if ctrl["id"] in linked_ids else 0.0
        final_score  = eff * pw * 0.5 + sim * 0.3 + linked_bonus

        scored.append({**ctrl, "recommendation_score": round(final_score, 4),
                       "is_directly_mapped": ctrl["id"] in linked_ids})

    scored.sort(key=lambda x: x["recommendation_score"], reverse=True)
    return scored[:top_n]


# ── Multi-threat coverage analysis ───────────────────────────────
def multi_threat_coverage(threats: list, selected_controls: list,
                          all_controls: list) -> dict:
    """
    For each selected control, count how many selected threats it covers.
    Also find the best-coverage controls from all_controls.
    """
    threat_ids = [t["id"] for t in threats]

    # All control IDs that cover at least one selected threat
    candidate_ids = set()
    for t in threats:
        for tc in t.get("threat_controls", []):
            candidate_ids.add(tc)

    # Score each candidate control
    coverage_scores = []
    for ctrl in all_controls:
        if ctrl["id"] not in candidate_ids:
            continue
        covered = [tid for tid in threat_ids if ctrl["id"] in
                   [tc for t in threats for tc in t.get("threat_controls", [])
                    if t["id"] == tid]]
        cover_pct = round(len(covered) / max(len(threat_ids), 1) * 100, 1)
        pw        = PRIORITY_WEIGHT.get(ctrl.get("priority", "P3"), 0.70)
        eff       = float(ctrl.get("effectiveness", 0.7))
        score     = eff * 0.4 + pw * 0.3 + (cover_pct / 100) * 0.3

        coverage_scores.append({
            **ctrl,
            "covers_count": len(covered),
            "cover_pct":    cover_pct,
            "coverage_score": round(score, 4),
        })

    coverage_scores.sort(key=lambda x: x["coverage_score"], reverse=True)

    # Coverage matrix
    matrix = []
    for ctrl in selected_controls:
        row = {"control_id": ctrl["id"], "control_name": ctrl["name"], "cells": []}
        for t in threats:
            covered = ctrl["id"] in t.get("threat_controls", [])
            row["cells"].append({"threat_id": t["id"], "covered": covered})
        row["total_covered"] = sum(1 for c in row["cells"] if c["covered"])
        matrix.append(row)

    # Gaps
    gaps = []
    for t in threats:
        covered_by_any = any(
            ctrl["id"] in t.get("threat_controls", [])
            for ctrl in selected_controls
        )
        if not covered_by_any:
            gaps.append(t)

    return {
        "recommended_controls": coverage_scores[:8],
        "coverage_matrix":      matrix,
        "gaps":                 gaps,
        "gap_count":            len(gaps),
        "coverage_rate":        round((len(threats) - len(gaps)) / max(len(threats), 1) * 100, 1),
    }


# ── Aggregate risk for multiple threats ──────────────────────────
def aggregate_risk(ml_predictions: list) -> dict:
    if not ml_predictions:
        return {}

    scores  = [p.get("risk_score", 0)            for p in ml_predictions]
    probs   = [p.get("probability_score_0_5", 0) for p in ml_predictions]
    impacts = [p.get("impact_score_1_5", 0)      for p in ml_predictions]
    levels  = [p.get("risk_level", "LOW")         for p in ml_predictions]

    avg_score  = round(float(np.mean(scores)),  2)
    max_score  = round(float(np.max(scores)),   2)
    avg_prob   = round(float(np.mean(probs)),   2)
    avg_impact = round(float(np.mean(impacts)), 2)

    from ml.risk_model import score_to_label
    overall_level = score_to_label(max_score)

    dist = {l: levels.count(l) for l in ["CRITICAL", "HIGH", "MEDIUM", "LOW"]}

    return {
        "avg_risk_score":         avg_score,
        "max_risk_score":         max_score,
        "avg_probability_0_5":    avg_prob,
        "avg_impact_1_5":         avg_impact,
        "overall_risk_level":     overall_level,
        "risk_distribution":      dist,
        "total_threats_analyzed": len(ml_predictions),
    }
