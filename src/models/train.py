"""
Train 4 ML models, evaluate them, save the best one.

Usage:
    python scripts/train_models.py
"""

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score, confusion_matrix, f1_score, precision_score,
    recall_score, roc_auc_score,
)
from sklearn.model_selection import StratifiedKFold, cross_val_score, train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from xgboost import XGBClassifier

from src.data.loader import load_raw_data
from src.features.engineer import engineer_features, get_X_y
from src.utils.config import (
    FAILURE_THRESHOLD, MODELS_DIR, SEED, TEST_SIZE, FEATURE_COLUMNS,
)
from src.utils.logger import get_logger

logger = get_logger(__name__)


def build_models(y_train) -> dict:
    """Build the 4 candidate models with balanced class weights."""
    scale_pos = (y_train == 0).sum() / (y_train == 1).sum()
    return {
        "Logistic Regression": Pipeline([
            ("scaler", StandardScaler()),
            ("clf", LogisticRegression(class_weight="balanced", max_iter=2000, random_state=SEED)),
        ]),
        "Random Forest": RandomForestClassifier(
            n_estimators=200, max_depth=6, class_weight="balanced",
            random_state=SEED, n_jobs=-1,
        ),
        "XGBoost": XGBClassifier(
            n_estimators=200, learning_rate=0.08, max_depth=4,
            random_state=SEED, eval_metric="logloss",
            scale_pos_weight=scale_pos,
        ),
        "Gradient Boosting": GradientBoostingClassifier(
            n_estimators=150, learning_rate=0.08, max_depth=4,
            random_state=SEED,
        ),
    }


def tune_threshold(y_true, y_proba, lo=0.2, hi=0.8, n=61) -> tuple[float, float]:
    """Find the probability threshold that maximizes F1 on the failure class."""
    best_th, best_f1 = 0.5, -1.0
    for th in np.linspace(lo, hi, n):
        preds = (y_proba >= th).astype(int)
        f1 = f1_score(y_true, preds, pos_label=1, zero_division=0)
        if f1 > best_f1:
            best_f1, best_th = f1, float(th)
    return best_th, best_f1


def train_and_save(save_dir: Path = MODELS_DIR) -> dict:
    """Full training pipeline. Saves xgboost_v1.pkl + model_metadata.json."""
    save_dir.mkdir(parents=True, exist_ok=True)

    # 1. Load + engineer
    raw = load_raw_data()
    data = engineer_features(raw["sessions"], raw["students"], raw["evals"])
    X, y = get_X_y(data)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=TEST_SIZE, random_state=SEED, stratify=y
    )
    logger.info(f"Train: {len(X_train)} | Test: {len(X_test)} | Features: {X.shape[1]}")

    # 2. 5-fold CV
    logger.info("Running 5-fold cross-validation...")
    models = build_models(y_train)
    cv = StratifiedKFold(n_splits=5, shuffle=True, random_state=SEED)
    cv_results = {}
    for name, model in models.items():
        auc = cross_val_score(model, X_train, y_train, cv=cv, scoring="roc_auc", n_jobs=-1)
        f1 = cross_val_score(model, X_train, y_train, cv=cv, scoring="f1", n_jobs=-1)
        cv_results[name] = {
            "cv_auc_mean": float(auc.mean()), "cv_auc_std": float(auc.std()),
            "cv_f1_mean": float(f1.mean()), "cv_f1_std": float(f1.std()),
        }
        logger.info(f"  {name:22s} AUC={auc.mean():.4f}±{auc.std():.4f} | F1={f1.mean():.4f}")

    # 3. Train each on full train set, evaluate on test
    logger.info("Training final models on full train set...")
    test_results = {}
    for name, model in models.items():
        model.fit(X_train, y_train)
        y_proba = model.predict_proba(X_test)[:, 1]
        best_th, _ = tune_threshold(y_test, y_proba)
        y_pred = (y_proba >= best_th).astype(int)

        test_results[name] = {
            "threshold": best_th,
            "accuracy": accuracy_score(y_test, y_pred),
            "precision": precision_score(y_test, y_pred, pos_label=1, zero_division=0),
            "recall": recall_score(y_test, y_pred, pos_label=1, zero_division=0),
            "f1": f1_score(y_test, y_pred, pos_label=1, zero_division=0),
            "roc_auc": roc_auc_score(y_test, y_proba),
            "confusion_matrix": confusion_matrix(y_test, y_pred).tolist(),
        }
        logger.info(f"  {name:22s} AUC={test_results[name]['roc_auc']:.4f} | F1={test_results[name]['f1']:.4f} | Th={best_th:.2f}")

    # 4. Pick winner by F1
    winner_name = max(test_results, key=lambda k: test_results[k]["f1"])
    winner_model = models[winner_name]
    winner_threshold = test_results[winner_name]["threshold"]
    logger.info(f"Winner: {winner_name} (F1={test_results[winner_name]['f1']:.4f})")

    # 5. Save artifacts
    model_path = save_dir / "model_v1.pkl"
    joblib.dump(winner_model, model_path)
    logger.info(f"Saved model: {model_path}")

    metadata = {
        "algorithm": winner_name,
        "threshold": winner_threshold,
        "features": FEATURE_COLUMNS,
        "test_results": test_results,
        "cv_results": cv_results,
    }
    meta_path = save_dir / "model_metadata.json"
    with open(meta_path, "w") as f:
        json.dump(metadata, f, indent=2)
    logger.info(f"Saved metadata: {meta_path}")

    return metadata