"""API route definitions."""

import pandas as pd
from fastapi import APIRouter

from src.api.schemas import StudentData, PredictionResponse
from src.data.loader import load_raw_data
from src.features.engineer import engineer_features
from src.models.predict import predict_risk, predict_batch
from src.utils.config import RAW_DATA_DIR
from src.utils.logger import get_logger

logger = get_logger(__name__)

router = APIRouter()

# Cached cohort (computed once on first request)
_cohort_cache = None


def _get_cohort():
    """Compute the cohort predictions once, cache them."""
    global _cohort_cache
    if _cohort_cache is None:
        logger.info("Computing cohort predictions (first call)...")
        raw = load_raw_data(RAW_DATA_DIR)
        data = engineer_features(raw["sessions"], raw["students"], raw["evals"])

        # Held-out 20% (same seed as training → disjoint from training set)
        from sklearn.model_selection import train_test_split
        _, holdout = train_test_split(
            data, test_size=0.2, random_state=42, stratify=data["target"]
        )
        cohort = predict_batch(holdout)
        cohort = cohort.sort_values("failure_probability", ascending=False).reset_index(drop=True)
        _cohort_cache = cohort
        logger.info(f"Cohort cached: {len(cohort)} students")
    return _cohort_cache


@router.post("/predict", response_model=PredictionResponse)
def predict(data: StudentData):
    """Predict risk for a single student."""
    return predict_risk(data.model_dump())


@router.get("/cohort")
def get_cohort():
    """Return the top 100 highest-risk students from the held-out cohort."""
    cohort = _get_cohort()
    top = cohort.head(100)

    cols = [
        "student_id", "avg_errors", "max_errors", "std_errors",
        "prior_flight_hours", "icao_english_level",
        "failure_probability", "risk_level",
    ]
    return {
        "total_students": int(len(cohort)),
        "high_risk_count": int((cohort["risk_level"] == "HIGH").sum()),
        "medium_risk_count": int((cohort["risk_level"] == "MEDIUM").sum()),
        "low_risk_count": int((cohort["risk_level"] == "LOW").sum()),
        "students": top[cols].round(3).to_dict(orient="records"),
    }


@router.get("/model-info")
def get_model_info():
    """Return model metadata, ROC curve data, and feature importance."""
    from src.models.predict import load_model
    from sklearn.metrics import roc_curve, auc

    model, metadata = load_model()
    cohort = _get_cohort()

    # Recover the label + probas for ROC curve
    y_true = (cohort["risk_level"] == "HIGH").astype(int)  # placeholder; will compute properly
    # Better: use target from engineer_features output
    from src.data.loader import load_raw_data
    from src.features.engineer import engineer_features
    from sklearn.model_selection import train_test_split

    raw = load_raw_data(RAW_DATA_DIR)
    data = engineer_features(raw["sessions"], raw["students"], raw["evals"])
    _, holdout = train_test_split(data, test_size=0.2, random_state=42, stratify=data["target"])

    from src.utils.config import FEATURE_COLUMNS
    X_holdout = holdout[FEATURE_COLUMNS]
    y_holdout = holdout["target"]
    probas = model.predict_proba(X_holdout)[:, 1]
    fpr, tpr, _ = roc_curve(y_holdout, probas)
    roc_auc = auc(fpr, tpr)

    # Confusion matrix at saved threshold
    threshold = metadata["threshold"]
    y_pred = (probas >= threshold).astype(int)
    from sklearn.metrics import confusion_matrix
    cm = confusion_matrix(y_holdout, y_pred)

    # Feature importance
    feat_imp = sorted(
        zip(FEATURE_COLUMNS, model.feature_importances_),
        key=lambda x: x[1], reverse=True,
    )

    # Model comparison table (from training results)
    comparison = []
    for name, res in metadata["test_results"].items():
        comparison.append({
            "model": name,
            "roc_auc": round(res["roc_auc"], 4),
            "f1": round(res["f1"], 4),
            "recall": round(res["recall"], 4),
            "precision": round(res["precision"], 4),
        })

    return {
        "roc_curve": {
            "fpr": fpr.tolist()[:100],
            "tpr": tpr.tolist()[:100],
            "auc": round(roc_auc, 4),
        },
        "confusion_matrix": cm.tolist(),
        "feature_importance": [
            {"name": n, "importance": round(float(v), 4)} for n, v in feat_imp
        ],
        "model_comparison": comparison,
        "metadata": {
            "algorithm": metadata["algorithm"],
            "num_features": len(FEATURE_COLUMNS),
            "training_size": int(len(data) - len(holdout)),
            "holdout_size": int(len(holdout)),
            "threshold": round(threshold, 2),
        },
    }


@router.get("/health")
def health():
    return {"status": "ok"}