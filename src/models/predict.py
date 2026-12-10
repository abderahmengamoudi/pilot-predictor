"""Load the trained model and make predictions."""

import json
from pathlib import Path

import joblib
import pandas as pd

from src.utils.config import MODELS_DIR, FEATURE_COLUMNS
from src.utils.logger import get_logger

logger = get_logger(__name__)

_model = None
_metadata = None


def load_model(models_dir: Path = MODELS_DIR):
    """Load model + metadata from disk (cached after first load)."""
    global _model, _metadata
    if _model is None:
        model_path = models_dir / "model_v1.pkl"
        meta_path = models_dir / "model_metadata.json"
        if not model_path.exists():
            raise FileNotFoundError(
                f"Model not found at {model_path}. "
                f"Run 'python scripts/train_models.py' first."
            )
        _model = joblib.load(model_path)
        with open(meta_path) as f:
            _metadata = json.load(f)
        logger.info(f"Loaded model: {_metadata['algorithm']} (threshold={_metadata['threshold']:.2f})")
    return _model, _metadata


def predict_risk(features: dict) -> dict:
    """
    Predict risk for a single student.

    Args:
        features: dict with all keys in FEATURE_COLUMNS

    Returns:
        dict with risk_level, failure_probability, message
    """
    model, metadata = load_model()
    threshold = metadata["threshold"]

    logger.info(f"DEBUG predict_risk received: avg_errors={features.get('avg_errors')}, total_errors={features.get('total_errors')}, icao={features.get('icao_english_level')}")

    # Build DataFrame in the exact column order the model expects
    input_df = pd.DataFrame([features])[FEATURE_COLUMNS]

    proba = float(model.predict_proba(input_df)[0, 1])

    if proba >= threshold:
        risk = "HIGH"
    elif proba >= threshold * 0.6:
        risk = "MEDIUM"
    else:
        risk = "LOW"

    return {
        "risk_level": risk,
        "failure_probability": round(proba, 3),
        "message": f"Student has a {proba * 100:.1f}% chance of failing Checkpoint 4.",
    }


def predict_batch(df: pd.DataFrame) -> pd.DataFrame:
    """Predict risk for a DataFrame of students. Returns df with added columns."""
    model, metadata = load_model()
    threshold = metadata["threshold"]

    X = df[FEATURE_COLUMNS]
    probas = model.predict_proba(X)[:, 1]

    out = df.copy()
    out["failure_probability"] = probas
    out["risk_level"] = out["failure_probability"].apply(
        lambda p: "HIGH" if p >= threshold else ("MEDIUM" if p >= threshold * 0.6 else "LOW")
    )
    return out