"""Find a student from training data whose predicted risk is 30-50%."""

import pandas as pd
from src.data.loader import load_raw_data
from src.features.engineer import engineer_features
from src.utils.config import RAW_DATA_DIR, FEATURE_COLUMNS
from src.models.predict import load_model


def main():
    model, meta = load_model()
    raw = load_raw_data(RAW_DATA_DIR)
    data = engineer_features(raw["sessions"], raw["students"], raw["evals"])

    X = data[FEATURE_COLUMNS]
    probas = model.predict_proba(X)[:, 1]
    data["proba"] = probas

    # Find students with predicted proba between 0.30 and 0.50
    medium = data[(data["proba"] >= 0.30) & (data["proba"] <= 0.50)]

    print(f"Found {len(medium)} students with 30-50% predicted risk.\n")

    if len(medium) > 0:
        student = medium.iloc[0]
        print(f"=== Example MEDIUM risk student: {student['student_id']} ===")
        print(f"Predicted: {student['proba']*100:.1f}%")
        print(f"Actual:    {'FAILED' if student['target'] == 1 else 'PASSED'}")
        print()
        print("Feature values (paste into the form):")
        for col in FEATURE_COLUMNS:
            print(f"  {col}: {student[col]}")


if __name__ == "__main__":
    main()