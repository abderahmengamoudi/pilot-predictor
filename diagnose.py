"""One-off diagnostic script. Delete after use."""

import json
import joblib
import pandas as pd

from src.utils.config import FEATURE_COLUMNS, RAW_DATA_DIR
from src.data.loader import load_raw_data
from src.features.engineer import engineer_features


def main():
    print("=" * 60)
    print("DIAGNOSTIC 1 — Model behavior on training data")
    print("=" * 60)

    model = joblib.load("models/model_v1.pkl")
    raw = load_raw_data(RAW_DATA_DIR)
    data = engineer_features(raw["sessions"], raw["students"], raw["evals"])

    X = data[FEATURE_COLUMNS]
    y = data["target"]
    probas = model.predict_proba(X)[:, 1]

    print(f"Mean predicted P(fail) for actual PASS: {probas[y == 0].mean():.4f}")
    print(f"Mean predicted P(fail) for actual FAIL: {probas[y == 1].mean():.4f}")
    print()

    i = data["avg_errors"].idxmax()
    print("Student with highest avg_errors in training:")
    print(f"  Student ID: {data.loc[i, 'student_id']}")
    print(f"  avg_errors: {data.loc[i, 'avg_errors']:.2f}")
    print(f"  Model P(fail): {probas[i]:.4f}")
    print(f"  Actual outcome: {'FAILED' if y[i] == 1 else 'PASSED'}")
    print()

    print("=" * 60)
    print("DIAGNOSTIC 2 — Model metadata")
    print("=" * 60)
    with open("models/model_metadata.json") as f:
        meta = json.load(f)
    print(f"Algorithm: {meta['algorithm']}")
    print(f"Threshold: {meta['threshold']}")
    print(f"Number of features stored: {len(meta['features'])}")
    print()
    print("Test results (from training time):")
    for name, res in meta["test_results"].items():
        print(
            f"  {name:22s} AUC={res['roc_auc']:.4f}  "
            f"F1={res['f1']:.4f}  "
            f"Recall={res['recall']:.4f}  "
            f"Precision={res['precision']:.4f}"
        )
    print()

    print("=" * 60)
    print("DIAGNOSTIC 3 — Scenario 3 prediction")
    print("=" * 60)
    scenario_3 = {
        "avg_errors": 1.3, "max_errors": 4, "min_errors": 0, "std_errors": 1.1,
        "median_errors": 1, "avg_response_time": 3600, "std_response_time": 850,
        "avg_altitude_dev": 45, "avg_decision_latency": 1.9, "avg_heading_dev": 3.2,
        "max_response_time": 4900, "max_altitude_dev": 95, "max_decision_latency": 3.0,
        "total_errors": 13, "total_sessions": 10, "error_per_difficulty": 1.0,
        "error_times_difficulty": 1.6, "spike_count": 1, "errors_slope": 0.0,
        "spike_ratio": 0.1, "error_range": 4, "prior_flight_hours": 15,
        "icao_english_level": 3, "age": 22,
    }
    df = pd.DataFrame([scenario_3])[FEATURE_COLUMNS]
    proba = model.predict_proba(df)[0]
    print(f"Class order: {model.classes_}")
    print(f"P(pass) = {proba[0]:.6f}")
    print(f"P(fail) = {proba[1]:.6f}")
    print(f"Expected for MEDIUM: ~0.25-0.45")
    print()

    print("=" * 60)
    print("DIAGNOSTIC 4 — Training data distribution (key features)")
    print("=" * 60)
    for col in ["avg_errors", "max_errors", "std_errors", "total_errors",
                "error_per_difficulty", "avg_decision_latency"]:
        s = data[col].describe()
        print(
            f"{col:22s} mean={s['mean']:7.2f}  p50={s['50%']:7.2f}  "
            f"p75={s['75%']:7.2f}  max={s['max']:7.2f}"
        )


if __name__ == "__main__":
    main()