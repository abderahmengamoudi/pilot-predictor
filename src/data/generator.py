"""
Synthetic data generator for pilot training performance prediction.

This module is importable. For CLI use, see scripts/generate_data.py.
"""

import random
from datetime import datetime, timedelta
from pathlib import Path

import numpy as np
import pandas as pd
from faker import Faker

from src.utils.config import (
    SEED, N_STUDENTS, START_DATE, SCENARIOS, SCENARIO_DIFFICULTY,
    CHECKPOINTS, RAW_DATA_DIR,
)
from src.utils.logger import get_logger

logger = get_logger(__name__)


# ---------- Setup ----------
def _seed_everything(seed: int = SEED) -> None:
    random.seed(seed)
    np.random.seed(seed)
    Faker.seed(seed)


# ---------- Student generation ----------
def generate_students(n: int) -> pd.DataFrame:
    """Generate n students with background, prior hours, and latent skill."""
    fake = Faker()
    students = []
    start = datetime.fromisoformat(START_DATE)

    for i in range(n):
        prior_hours = max(0.0, float(np.random.normal(20, 15)))
        icao_level = int(np.random.choice([3, 4, 5, 6], p=[0.1, 0.3, 0.4, 0.2]))
        background = str(np.random.choice(
            ["science", "engineering", "other"], p=[0.4, 0.4, 0.2]
        ))

        skill = (
            0.30 * min(prior_hours / 50.0, 1.0)
            + 0.40 * ((icao_level - 3) / 3.0)
            + 0.30 * (1.0 if background in ("science", "engineering") else 0.5)
        )
        skill = float(np.clip(skill + np.random.normal(0, 0.08), 0.08, 0.92))

        students.append({
            "student_id": f"S{i:04d}",
            "name": fake.name(),
            "enrollment_date": start + timedelta(days=random.randint(0, 60)),
            "age": int(np.random.randint(18, 35)),
            "prior_flight_hours": round(prior_hours, 1),
            "icao_english_level": icao_level,
            "background": background,
            "_latent_skill": skill,
        })
    return pd.DataFrame(students)


# ---------- Session + evaluation generation ----------
def generate_sessions_and_evals(students_df: pd.DataFrame):
    """Generate sessions, evaluations, and interventions for all students."""
    sessions_rows = []
    evals_rows = []
    interventions_rows = []

    for _, student in students_df.iterrows():
        skill = student["_latent_skill"]
        learning_rate = float(np.random.uniform(0.008, 0.025))
        early_instability = float(np.random.uniform(0.6, 1.4))

        current_date = student["enrollment_date"]
        session_counter = 0
        student_sessions = []
        cp4_passed = True

        for checkpoint in CHECKPOINTS:
            n_sessions = int(np.random.randint(8, 14))

            for s in range(n_sessions):
                session_counter += 1
                current_date += timedelta(days=random.randint(1, 4))
                scenario = random.choice(SCENARIOS)
                difficulty = SCENARIO_DIFFICULTY[scenario]
                fatigue = 1.0 + 0.04 * (s % 5)
                current_skill = min(0.97, skill + learning_rate * session_counter)

                response_time_ms = (
                    2200.0 / (current_skill + 0.25) * difficulty * fatigue
                    + np.random.normal(0, 160)
                )
                altitude_deviation_ft = abs(
                    np.random.normal(70.0 * difficulty * (1.0 - current_skill), 30)
                )
                heading_deviation_deg = abs(
                    np.random.normal(5.5 * difficulty * (1.0 - current_skill), 2.0)
                )
                decision_latency_s = max(
                    0.3,
                    np.random.normal(2.8 * difficulty * (1.0 - current_skill) + 0.4, 0.45),
                )

                student_sessions.append({
                    "session_id": f"SS{session_counter:05d}",
                    "student_id": student["student_id"],
                    "date": current_date.date().isoformat(),
                    "scenario_type": scenario,
                    "duration_min": int(np.random.normal(45, 7)),
                    "response_time_avg_ms": float(response_time_ms),
                    "_current_skill": current_skill,
                    "_difficulty": difficulty,
                    "altitude_deviation_ft": float(altitude_deviation_ft),
                    "heading_deviation_deg": float(heading_deviation_deg),
                    "decision_latency_s": float(decision_latency_s),
                    "checkpoint_block": checkpoint,
                })

            # Checkpoint evaluation
            checkpoint_difficulty = 1.0 + 0.12 * (checkpoint - 1)
            current_skill = min(0.97, skill + learning_rate * session_counter)
            pass_prob = 1.0 / (
                1.0 + np.exp(-9.0 * (current_skill - 0.52 * checkpoint_difficulty))
            )
            passed = bool(np.random.rand() < pass_prob)
            score = int(np.clip(
                45.0 + 55.0 * current_skill - 12.0 * (checkpoint_difficulty - 1.0)
                + np.random.normal(0, 4),
                0, 100,
            ))

            if checkpoint == 4:
                cp4_passed = passed

            evals_rows.append({
                "eval_id": f"EV{len(evals_rows):05d}",
                "student_id": student["student_id"],
                "checkpoint_number": checkpoint,
                "date": current_date.date().isoformat(),
                "passed": passed,
                "score": score,
            })

            if not passed and np.random.rand() < 0.65:
                interventions_rows.append({
                    "intervention_id": f"IN{len(interventions_rows):05d}",
                    "student_id": student["student_id"],
                    "date": current_date.date().isoformat(),
                    "type": random.choice(["extra_sim", "ground_school", "counseling"]),
                    "outcome": random.choice(["improved", "no_change", "unknown"]),
                })

        # Inject early-warning signal tied to actual Checkpoint 4 failure
        for row in student_sessions:
            c_skill = row.pop("_current_skill")
            diff = row.pop("_difficulty")

            base_errors = (2.2 * ((1.0 - c_skill) ** 1.3)) * (0.7 + 0.3 * diff)
            if not cp4_passed and row["checkpoint_block"] == 1:
                if np.random.rand() < 0.75:
                    base_errors += 2.2 * early_instability
                row["decision_latency_s"] += max(0.0, np.random.normal(0.35, 0.25))
                row["altitude_deviation_ft"] += max(0.0, np.random.normal(12.0, 10.0))
                row["response_time_avg_ms"] += max(0.0, np.random.normal(140.0, 110.0))

            row["error_count"] = max(0, int(np.random.poisson(max(0.1, base_errors))))
            row["response_time_avg_ms"] = round(row["response_time_avg_ms"], 1)
            row["altitude_deviation_ft"] = round(row["altitude_deviation_ft"], 1)
            row["heading_deviation_deg"] = round(row["heading_deviation_deg"], 2)
            row["decision_latency_s"] = round(row["decision_latency_s"], 2)
            sessions_rows.append(row)

    return (
        pd.DataFrame(sessions_rows),
        pd.DataFrame(evals_rows),
        pd.DataFrame(interventions_rows),
    )


# ---------- Main entry point ----------
def generate_all_data(
    n_students: int = N_STUDENTS,
    seed: int = SEED,
    output_dir: Path = RAW_DATA_DIR,
) -> dict:
    """Generate all 4 CSVs and save them to output_dir. Returns row counts."""
    _seed_everything(seed)
    output_dir.mkdir(parents=True, exist_ok=True)

    logger.info(f"Generating {n_students} students...")
    students = generate_students(n_students)

    logger.info("Generating sessions, evals, interventions...")
    sessions, evals, interventions = generate_sessions_and_evals(students)

    students_out = students.drop(columns=["_latent_skill"])

    students_out.to_csv(output_dir / "students.csv", index=False)
    sessions.to_csv(output_dir / "sessions.csv", index=False)
    evals.to_csv(output_dir / "evaluations.csv", index=False)
    interventions.to_csv(output_dir / "interventions.csv", index=False)

    stats = {
        "students": len(students_out),
        "sessions": len(sessions),
        "evaluations": len(evals),
        "interventions": len(interventions),
        "pass_rate": float(evals["passed"].mean()),
    }
    logger.info(f"Done: {stats}")
    return stats