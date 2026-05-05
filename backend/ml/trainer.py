# ─────────────────────────────────────────────────────────────────
#  ml/trainer.py  –  standalone training script
#  Run: python -m ml.trainer
# ─────────────────────────────────────────────────────────────────
import sys, os
sys.path.insert(0, os.path.dirname(os.path.dirname(__file__)))

import numpy as np
from sklearn.model_selection import cross_val_score, StratifiedKFold
from sklearn.metrics import classification_report, confusion_matrix
from ml.risk_model import train_models, _generate_training_data, get_models, build_features, predict_risk


def evaluate_models():
    print("\n" + "═"*60)
    print("  Cyber Threat Intel — ML Model Training & Evaluation")
    print("═"*60 + "\n")

    X, y = _generate_training_data(5000)
    models = train_models()

    for name, pipe in models.items():
        print(f"\n─── {name.upper().replace('_',' ')} ───")
        cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=42)
        scores = cross_val_score(pipe, X, y, cv=cv, scoring="accuracy")
        print(f"  CV Accuracy: {scores.mean():.3f} ± {scores.std():.3f}")

        # Train/test split report
        split = int(len(X) * 0.8)
        pipe.fit(X[:split], y[:split])
        preds = pipe.predict(X[split:])
        print("\n  Classification Report:")
        print(classification_report(y[split:], preds, target_names=["CRITICAL","HIGH","LOW","MEDIUM"]))

    # Spot checks
    print("\n─── SPOT CHECKS ───")
    tests = [
        (10, 0.90, 5, "ESCALATING", "Expected: CRITICAL"),
        (8,  0.65, 4, "INCREASING", "Expected: HIGH"),
        (5,  0.50, 3, "STABLE",     "Expected: MEDIUM"),
        (2,  0.20, 1, "DECLINING",  "Expected: LOW"),
        (9,  0.80, 5, "ESCALATING", "Expected: CRITICAL"),
    ]
    for w, p, i, t, exp in tests:
        result = predict_risk(w, p, i, t)
        print(f"  w={w} p={p} i={i} t={t} → {result['risk_level']:8s} (conf={result['confidence']}) {exp}")

    print("\n✅ Training complete. Models saved to ml/saved_models/\n")


if __name__ == "__main__":
    evaluate_models()
