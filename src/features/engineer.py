"""
Feature engineering for the Pilot Risk Predictor.

Takes raw sessions + students DataFrames and produces the 24-feature
matrix used by the ML model.
"""

import numpy as np
import pandas as pd

from src.utils.config import SCENARIO_DIFFICULTY, FEATURE_COLUMNS
from src.utils.logger import get_logger

logger = get_logger(__name__)


def _compute_slope(group: pd.DataFrame) -> float:
    """Slope of error_count over session_number. Negative = improving."""
    if len(group) < 2:
        return 0.0
    x = group["session_number"].values
    y = group["error_count"].values
    return float(np.polyfit(x, y, 1)[0])


def engineer_features(
    sessions: pd.DataFrame,
    students: pd.DataFrame,
    evals: pd.DataFrame,
) -> pd.DataFrame:
    """
    Build the feature matrix for all students.

    Returns a DataFrame with:
      - one row per student
      - FEATURE_COLUMNS (24 features)
      - 'student_id', 'passed', 'target'
    """
    logger.info("Engineering features from Checkpoint 1 sessions...")

    early = sessions[sessions["checkpoint_block"] == 1].copy()
    early["difficulty"] = early["scenario_type"].map(SCENARIO_DIFFICULTY)
    early = early.sort_values(["student_id", "date"]).reset_index(drop=True)
    early["session_number"] = early.groupby("student_id").cumcount() + 1

    early["error_per_difficulty"] = early["error_count"] / early["difficulty"]
    early["error_times_difficulty"] = early["error_count"] * early["difficulty"]
    early["is_error_spike"] = (early["error_count"] > 3).astype(int)

    trends = (
        early.groupby("student_id")
        .apply(_compute_slope, include_groups=False)
        .reset_index()
    )
    trends.columns = ["student_id", "errors_slope"]

    features = early.groupby("student_id").agg(
        avg_errors=("error_count", "mean"),
        max_errors=("error_count", "max"),
        min_errors=("error_count", "min"),
        std_errors=("error_count", "std"),
        median_errors=("error_count", "median"),
        avg_response_time=("response_time_avg_ms", "mean"),
        std_response_time=("response_time_avg_ms", "std"),
        avg_altitude_dev=("altitude_deviation_ft", "mean"),
        avg_decision_latency=("decision_latency_s", "mean"),
        avg_heading_dev=("heading_deviation_deg", "mean"),
        total_errors=("error_count", "sum"),
        total_sessions=("error_count", "count"),
        error_per_difficulty=("error_per_difficulty", "mean"),
        error_times_difficulty=("error_times_difficulty", "mean"),
        spike_count=("is_error_spike", "sum"),
        max_response_time=("response_time_avg_ms", "max"),
        max_altitude_dev=("altitude_deviation_ft", "max"),
        max_decision_latency=("decision_latency_s", "max"),
    ).reset_index()

    for col in ["std_errors", "std_response_time"]:
        features[col] = features[col].fillna(0.0)

    features = features.merge(trends, on="student_id", how="left")
    features["errors_slope"] = features["errors_slope"].fillna(0.0)
    features["spike_ratio"] = features["spike_count"] / features["total_sessions"]
    features["error_range"] = features["max_errors"] - features["min_errors"]

    features = features.merge(
        students[["student_id", "prior_flight_hours", "icao_english_level", "age"]],
        on="student_id",
    )

    final = evals[evals["checkpoint_number"] == 4][["student_id", "passed"]]
    data = features.merge(final, on="student_id")
    data["target"] = (~data["passed"]).astype(int)

    logger.info(f"Features ready: {len(data)} students × {len(FEATURE_COLUMNS)} features")
    return data


def get_X_y(data: pd.DataFrame):
    """Split a feature DataFrame into X (features) and y (target)."""
    X = data[FEATURE_COLUMNS]
    y = data["target"]
    return X, y