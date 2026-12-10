"""Central configuration for the Pilot Risk Predictor project."""

from pathlib import Path

# ---------- Paths ----------
PROJECT_ROOT = Path(__file__).parent.parent.parent
DATA_DIR = PROJECT_ROOT / "data"
RAW_DATA_DIR = DATA_DIR / "raw"
PROCESSED_DATA_DIR = DATA_DIR / "processed"
MODELS_DIR = PROJECT_ROOT / "models"

# ---------- Random seed ----------
SEED = 42

# ---------- Data generation ----------
N_STUDENTS = 2000
START_DATE = "2023-09-01"

# ---------- Scenarios ----------
SCENARIOS = [
    "ILS_approach", "engine_failure", "stall_recovery",
    "crosswind_landing", "go_around", "emergency_descent",
]
SCENARIO_DIFFICULTY = {
    "ILS_approach": 1.0,
    "engine_failure": 1.6,
    "stall_recovery": 1.4,
    "crosswind_landing": 1.3,
    "go_around": 0.9,
    "emergency_descent": 1.7,
}
CHECKPOINTS = [1, 2, 3, 4]

# ---------- Features ----------
FEATURE_COLUMNS = [
    "avg_errors", "max_errors", "min_errors", "std_errors", "median_errors",
    "avg_response_time", "std_response_time", "avg_altitude_dev",
    "avg_decision_latency", "avg_heading_dev", "total_errors", "total_sessions",
    "error_per_difficulty", "error_times_difficulty", "spike_count",
    "max_response_time", "max_altitude_dev", "max_decision_latency",
    "errors_slope", "spike_ratio", "error_range",
    "prior_flight_hours", "icao_english_level", "age",
]

# ---------- Model ----------
FAILURE_THRESHOLD = 0.35
MEDIUM_THRESHOLD = 0.20
TEST_SIZE = 0.20