# ─────────────────────────────────────────────────────────────────
#  ml/risk_model.py  –  Traditional ML risk scoring
#  Models: RandomForest · GradientBoosting · KNN
# ─────────────────────────────────────────────────────────────────
import numpy as np
import joblib, os
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import LabelEncoder, StandardScaler
from sklearn.pipeline import Pipeline

MODEL_DIR  = os.path.join(os.path.dirname(__file__), "saved_models")
os.makedirs(MODEL_DIR, exist_ok=True)

RISK_LABELS   = ["LOW", "MEDIUM", "HIGH", "CRITICAL"]
IMPACT_MAP    = {"low": 1, "medium": 2, "high": 3, "critical": 4}
TREND_MAP     = {"DECLINING": 0, "STABLE": 1, "INCREASING": 2, "ESCALATING": 3}

# ── Feature engineering ───────────────────────────────────────────
def build_features(weight: float, probability: float,
                   impact_score: int, trend: str = "STABLE") -> np.ndarray:
    """
    Returns a 1-D feature vector:
    [weight, probability, impact_score, trend_enc,
     risk_raw, weight_x_prob, prob_x_impact, weight_sq, prob_sq, composite]
    """
    trend_enc     = TREND_MAP.get(trend.upper(), 1)
    risk_raw      = weight * probability
    w_x_p         = weight * probability
    p_x_i         = probability * impact_score
    w_sq           = weight ** 2
    p_sq           = probability ** 2
    composite      = (weight * 0.4 + probability * 10 * 0.35 + impact_score * 2 * 0.25)
    return np.array([[weight, probability, impact_score, trend_enc,
                      risk_raw, w_x_p, p_x_i, w_sq, p_sq, composite]])


def score_to_label(score: float) -> str:
    if score >= 7.5: return "CRITICAL"
    if score >= 5.5: return "HIGH"
    if score >= 3.5: return "MEDIUM"
    return "LOW"


# ── Synthetic training data generator ────────────────────────────
def _generate_training_data(n: int = 3000):
    np.random.seed(42)
    X, y = [], []
    for _ in range(n):
        w  = np.random.uniform(1, 10)
        p  = np.random.uniform(0, 1)
        i  = np.random.randint(1, 6)
        t  = np.random.randint(0, 4)
        score = w * p
        label = score_to_label(score)
        feats = build_features(w, p, i, list(TREND_MAP.keys())[t])
        X.append(feats[0])
        y.append(label)
    return np.array(X), np.array(y)


# ── Model definitions ─────────────────────────────────────────────
def _build_models():
    return {
        "random_forest": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", RandomForestClassifier(
                n_estimators=200, max_depth=12,
                min_samples_split=4, class_weight="balanced",
                random_state=42, n_jobs=-1
            )),
        ]),
        "gradient_boosting": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", GradientBoostingClassifier(
                n_estimators=150, learning_rate=0.08,
                max_depth=5, subsample=0.8,
                random_state=42
            )),
        ]),
        "knn": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", KNeighborsClassifier(
                n_neighbors=7, weights="distance",
                metric="euclidean"
            )),
        ]),
    }


# ── Train + persist ───────────────────────────────────────────────
def train_models():
    print("[ML] Generating synthetic training data …")
    X, y = _generate_training_data(4000)
    models = _build_models()
    trained = {}
    for name, pipe in models.items():
        pipe.fit(X, y)
        path = os.path.join(MODEL_DIR, f"{name}.pkl")
        joblib.dump(pipe, path)
        trained[name] = pipe
        print(f"[ML] ✓ {name} trained & saved → {path}")
    return trained


def load_models():
    models = {}
    for name in ["random_forest", "gradient_boosting", "knn"]:
        path = os.path.join(MODEL_DIR, f"{name}.pkl")
        if os.path.exists(path):
            models[name] = joblib.load(path)
    if not models:
        models = train_models()
    return models


# ── Singleton model store ─────────────────────────────────────────
_MODELS: dict = {}

def get_models() -> dict:
    global _MODELS
    if not _MODELS:
        _MODELS = load_models()
    return _MODELS


# ── Public API ────────────────────────────────────────────────────
def predict_risk(weight: float, probability: float,
                 impact_score: int, trend: str = "STABLE") -> dict:
    """
    Ensemble prediction: majority vote across 3 models.
    Returns:
      {
        risk_level, risk_score (1-10), probability_score (0-5),
        impact_score (1-5), confidence, model_votes,
        individual_predictions
      }
    """
    features = build_features(weight, probability, impact_score, trend)
    models   = get_models()
    votes    = {}
    indiv    = {}
    probas   = {}

    for name, pipe in models.items():
        pred = pipe.predict(features)[0]
        votes[pred]  = votes.get(pred, 0) + 1
        indiv[name]  = pred
        if hasattr(pipe.named_steps["clf"], "predict_proba"):
            proba = pipe.predict_proba(features)[0]
            classes = pipe.named_steps["clf"].classes_
            probas[name] = dict(zip(classes, proba.tolist()))

    # Majority vote
    winner    = max(votes, key=votes.get)
    n_agree   = votes[winner]
    confidence= round(n_agree / len(models), 2)

    # Numeric risk score 1-10
    raw_score = round(float(weight) * float(probability), 3)
    risk_score= min(10.0, max(1.0, raw_score))

    # Probability on 0-5 scale
    prob_0_5  = round(float(probability) * 5, 2)

    return {
        "risk_level":            winner,
        "risk_score":            round(risk_score, 2),
        "probability_score_0_5": prob_0_5,
        "impact_score_1_5":      int(impact_score),
        "confidence":            confidence,
        "model_votes":           votes,
        "individual_predictions": indiv,
        "model_probabilities":   probas,
        "raw_weight":            float(weight),
        "raw_probability":       float(probability),
    }


def batch_predict(threats: list) -> list:
    """Predict risk for a list of threat dicts."""
    return [
        {**t, "ml_prediction": predict_risk(
            t["weight"], t["probability"], t["impact_score"],
            t.get("trend", "STABLE")
        )}
        for t in threats
    ]
