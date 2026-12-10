"""Shared pytest fixtures."""

import pytest
import pandas as pd
import subprocess
import sys
from pathlib import Path

# Make sure 'src' is importable
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.utils.config import RAW_DATA_DIR


@pytest.fixture(scope="session")
def data_dir():
    """Ensure data exists (generate if missing)."""
    if not (RAW_DATA_DIR / "sessions.csv").exists():
        subprocess.run(
            [sys.executable, "scripts/generate_data.py"],
            check=True,
        )
    return RAW_DATA_DIR


@pytest.fixture(scope="session")
def raw_data(data_dir):
    """Load all 4 raw CSVs."""
    return {
        "students": pd.read_csv(data_dir / "students.csv"),
        "sessions": pd.read_csv(data_dir / "sessions.csv"),
        "evals": pd.read_csv(data_dir / "evaluations.csv"),
        "interventions": pd.read_csv(data_dir / "interventions.csv"),
    }


@pytest.fixture(scope="session")
def engineered_data(raw_data):
    """Run feature engineering on the raw data."""
    from src.features.engineer import engineer_features
    return engineer_features(
        raw_data["sessions"],
        raw_data["students"],
        raw_data["evals"],
    )


@pytest.fixture(scope="session")
def trained_model():
    """Load the trained model (train if missing)."""
    from src.models.predict import load_model
    try:
        return load_model()
    except FileNotFoundError:
        subprocess.run(
            [sys.executable, "scripts/train_models.py"],
            check=True,
        )
        return load_model()