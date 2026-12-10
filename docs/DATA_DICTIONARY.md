# Data Dictionary — Pilot Training Dataset

## Overview

This project uses a **synthetic dataset** generated with a domain-informed causal process (see `generate_data.py`). No real student data was used. The synthetic data is designed so that a trained ML model can learn to predict Checkpoint 4 failures from Checkpoint 1 sessions.

## Why Synthetic Data?

The host university does not currently have digitized training records. Rather than block the project, we built a data generator that simulates a realistic pilot training pipeline. The schema matches what the university would need to collect to adopt this system in production.

## Files

| File | Rows | Description |
|---|---|---|
| `students.csv` | 2,000 | One row per student, with demographics and background |
| `sessions.csv` | ~84,000 | One row per simulator session |
| `evaluations.csv` | 8,000 | One row per checkpoint exam per student |
| `interventions.csv` | ~570 | Records of instructor interventions after failed checkpoints |

## `students.csv`

| Column | Type | Description | Example |
|---|---|---|---|
| `student_id` | string | Unique student ID | `S0421` |
| `name` | string | Synthetic full name | `Amina Ben Salah` |
| `enrollment_date` | date | Enrollment date at the university | `2023-09-15` |
| `age` | int | Age at enrollment | `24` |
| `prior_flight_hours` | float | Flight hours before enrollment | `18.5` |
| `icao_english_level` | int | ICAO English proficiency (3–6) | `4` |
| `background` | string | Academic background: `science`, `engineering`, or `other` | `engineering` |

## `sessions.csv`

| Column | Type | Description | Example |
|---|---|---|---|
| `session_id` | string | Unique session ID | `SS00042` |
| `student_id` | string | Foreign key to `students.csv` | `S0421` |
| `date` | date | Session date | `2023-10-02` |
| `scenario_type` | string | Training scenario type | `engine_failure` |
| `duration_min` | int | Session duration in minutes | `47` |
| `response_time_avg_ms` | float | Average response time to stimuli (ms) | `2340.5` |
| `error_count` | int | Number of recorded errors | `3` |
| `altitude_deviation_ft` | float | Average altitude deviation (feet) | `84.2` |
| `heading_deviation_deg` | float | Average heading deviation (degrees) | `6.1` |
| `decision_latency_s` | float | Average time to decision (seconds) | `1.4` |
| `checkpoint_block` | int | Which training block (1–4) | `1` |

**Scenario types:** `ILS_approach`, `engine_failure`, `stall_recovery`, `crosswind_landing`, `go_around`, `emergency_descent`

## `evaluations.csv`

| Column | Type | Description | Example |
|---|---|---|---|
| `eval_id` | string | Unique evaluation ID | `EV00042` |
| `student_id` | string | Foreign key to `students.csv` | `S0421` |
| `checkpoint_number` | int | Which checkpoint (1–4) | `4` |
| `date` | date | Evaluation date | `2024-04-20` |
| `passed` | bool | Whether the student passed | `true` |
| `score` | int | Exam score (0–100) | `78` |

## `interventions.csv`

| Column | Type | Description | Example |
|---|---|---|---|
| `intervention_id` | string | Unique intervention ID | `IN00042` |
| `student_id` | string | Foreign key to `students.csv` | `S0421` |
| `date` | date | Intervention date | `2024-02-15` |
| `type` | string | Intervention type: `extra_sim`, `ground_school`, `counseling` | `extra_sim` |
| `outcome` | string | Observed outcome: `improved`, `no_change`, `unknown` | `improved` |

## Assumptions & Limitations

- **Latent skill** is a simulation variable and is not observable in real life. It is used only inside `generate_data.py` and is dropped before saving.
- **Noise is Gaussian/Poisson** for most metrics. Real distributions may differ.
- **Scenario difficulties** are estimates and should be calibrated against real training data.
- **Labels** (pass/fail) are generated from a logistic function of `current_skill` at each checkpoint.

## How to Regenerate

```bash
python generate_data.py