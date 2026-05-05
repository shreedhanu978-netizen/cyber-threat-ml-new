# ─────────────────────────────────────────────────────────────────
#  utils/risk_engine.py  –  deterministic risk helpers (no ML)
#  Used as fallback when ML models are unavailable
# ─────────────────────────────────────────────────────────────────

PRIORITY_META = {
    "P1": {"color": "#ff2d55", "bg": "rgba(255,45,85,.2)",   "label": "P1 — CRITICAL · IMMEDIATE ACTION"},
    "P2": {"color": "#ff9f0a", "bg": "rgba(255,159,10,.2)",  "label": "P2 — HIGH · URGENT RESPONSE"},
    "P3": {"color": "#ffd60a", "bg": "rgba(255,214,10,.15)", "label": "P3 — MEDIUM · PLANNED REMEDIATION"},
    "P4": {"color": "#64d2ff", "bg": "rgba(100,210,255,.15)","label": "P4 — LOW · SCHEDULED MAINTENANCE"},
    "P5": {"color": "#30d158", "bg": "rgba(48,209,88,.15)",  "label": "P5 — MINIMAL · BEST EFFORT"},
}


def get_risk_level(weight: float, probability: float) -> dict:
    score = round(float(weight) * float(probability), 2)
    if   score >= 7.5: level, color = "CRITICAL", "#ff2d55"
    elif score >= 5.5: level, color = "HIGH",     "#ff9f0a"
    elif score >= 3.5: level, color = "MEDIUM",   "#ffd60a"
    else:              level, color = "LOW",       "#30d158"
    return {
        "level": level, "score": score, "color": color,
        "pct":   min(100, round(score / 10 * 100))
    }


def get_priority(weight: float, probability: float) -> str:
    score = weight * probability
    if   score >= 8.0: return "P1"
    elif score >= 6.5: return "P2"
    elif score >= 4.5: return "P3"
    elif score >= 2.5: return "P4"
    return "P5"


def probability_to_scale(prob: float) -> float:
    """Convert 0-1 probability to 0-5 display scale."""
    return round(float(prob) * 5, 2)


def impact_label_to_score(label: str) -> int:
    return {"low": 1, "medium": 2, "high": 3, "critical": 4}.get(label.lower(), 2)


def generate_recommendations(weight: float, probability: float) -> list:
    score = weight * probability
    if score >= 7.5:
        return [
            {"priority": "P1", "action": "Activate incident response playbook immediately"},
            {"priority": "P1", "action": "Deploy emergency response team and isolate affected segments"},
            {"priority": "P2", "action": "Brief executive leadership and board stakeholders"},
            {"priority": "P2", "action": "Engage external SOC and forensics support"},
            {"priority": "P3", "action": "Initiate threat hunting across all environments"},
        ]
    elif score >= 5.5:
        return [
            {"priority": "P2", "action": "Escalate to security team within 4 hours"},
            {"priority": "P2", "action": "Apply compensating controls immediately"},
            {"priority": "P3", "action": "Review and harden exposed configurations"},
            {"priority": "P3", "action": "Monitor for indicators of compromise"},
            {"priority": "P4", "action": "Schedule penetration test within 30 days"},
        ]
    else:
        return [
            {"priority": "P3", "action": "Add to vulnerability remediation backlog"},
            {"priority": "P4", "action": "Apply standard security hardening"},
            {"priority": "P4", "action": "Review monitoring coverage for this vector"},
            {"priority": "P5", "action": "Update threat model documentation"},
            {"priority": "P5", "action": "Document residual risk in risk register"},
        ]


def predict_threat_meta(weight: float, probability: float, trend: str) -> dict:
    score = weight * probability
    level = get_risk_level(weight, probability)["level"]
    timeframe = {"CRITICAL": "24–72 hours", "HIGH": "1–2 weeks",
                 "MEDIUM": "1–3 months", "LOW": "3–6 months"}.get(level, "Unknown")
    damage    = {9: "Catastrophic", 7: "Severe", 5: "Moderate"}.get(
        next((k for k in [9, 7, 5] if weight >= k), 0), "Minor")
    trend_color = {"ESCALATING": "#ff2d55", "INCREASING": "#ff9f0a",
                   "STABLE": "#ffd60a", "DECLINING": "#30d158"}.get(trend.upper(), "#ffd60a")
    return {
        "timeframe":    timeframe,
        "damage":       damage,
        "trend":        trend.upper(),
        "trend_color":  trend_color,
        "recommendations": generate_recommendations(weight, probability),
    }
