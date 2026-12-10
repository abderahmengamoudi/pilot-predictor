"""Load CSV datasets into pandas DataFrames."""

import pandas as pd
from pathlib import Path

from src.utils.config import RAW_DATA_DIR
from src.utils.logger import get_logger

logger = get_logger(__name__)


def load_raw_data(data_dir: Path = RAW_DATA_DIR) -> dict:
    """Load all 4 raw CSVs. Returns dict with keys: sessions, students, evals, interventions."""
    logger.info(f"Loading raw data from {data_dir}")
    return {
        "sessions": pd.read_csv(data_dir / "sessions.csv"),
        "students": pd.read_csv(data_dir / "students.csv"),
        "evals": pd.read_csv(data_dir / "evaluations.csv"),
        "interventions": pd.read_csv(data_dir / "interventions.csv"),
    }