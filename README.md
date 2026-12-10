<div align="center">

# ✈️ Pilot Risk Predictor

### An early-warning system that predicts which pilot students are at risk of failing their final checkpoint, *before* it happens.

[![Tests](https://github.com/abderahmengamoudi/pilot-predictor/actions/workflows/tests.yml/badge.svg)](https://github.com/abderahmengamoudi/pilot-predictor/actions/workflows/tests.yml)
[![Python](https://img.shields.io/badge/python-3.12+-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![React](https://img.shields.io/badge/react-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Docker](https://img.shields.io/badge/docker-ready-2496ED?logo=docker&logoColor=white)](https://www.docker.com/)
[![License: MIT](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

</div>

> 🎯 A full-stack ML application that analyzes simulator sessions, telemetry, and student background to flag at-risk pilot trainees so instructors can intervene while there is still time.

---

## 📊 Results

Evaluated on a **400-student holdout set** the model never saw during training.

| Metric | Score | What it means |
|---|---|---|
| **ROC-AUC** | **0.9814** | Excellent separation between pass and fail |
| **F1** (failure class) | **0.905** | Balanced precision and recall on the class that matters |
| **Recall** (failure class) | **0.884** | Catches ~88% of students who will fail |
| **Precision** (failure class) | **0.927** | ~93% of flagged students are truly at risk |
| **Accuracy** | **98%** | Overall correctness |

| Dataset | Size |
|---|---|
| Training set | 1,600 students |
| Holdout set | 400 students |
| Failure rate | 10.65% (class imbalance handled with `scale_pos_weight`) |

---

## 🖼️ Screenshots

### Overview
![Overview](docs/screenshots/01-overview.png)

### Single Student Prediction
![Single Student](docs/screenshots/02-single-student.png)

### Cohort View
![Cohort](docs/screenshots/03-cohort.png)

### Model Performance
![Model Performance](docs/screenshots/04-model-performance.png)

---

## 🧩 The Problem

Pilot training is one of the most expensive educational programs in the world. When a student fails the final **Checkpoint 4** exam, the institution loses months of training time and thousands of euros. Today, the host institution has **no data-driven way** to identify at-risk students before they fail. Instructors rely on intuition, and by the time a problem is obvious, it is often too late.

## 💡 The Solution

Pilot Risk Predictor is a full-stack AI application that turns raw training data into actionable early warnings:

1. 🧪 **Generates** a realistic synthetic dataset (2,000 students, ~84,000 simulator sessions)
2. 🤖 **Trains** an XGBoost classifier on 24 engineered features to predict Checkpoint 4 failure
3. ⚡ **Serves** real-time predictions through a FastAPI backend
4. 📈 **Visualizes** everything in a React dashboard for instructors with 4 views: Overview, Single Student, Cohort, and Model Performance

---

## 🏗️ Architecture

```
┌──────────────────────────────────────────────────────────────────┐
│                          DATA LAYER                              │
│   generator.py ──► data/raw/*.csv ──► loader.py                  │
└───────────────────────────────┬──────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                        FEATURE LAYER                             │
│   engineer.py  ──►  24 features (errors, telemetry, background)  │
└───────────────────────────────┬──────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                         MODEL LAYER                              │
│   train.py (4-model benchmark, 5-fold CV)                        │
│        └──► models/model_v1.pkl + model_metadata.json            │
│   predict.py (load once at startup, predict on demand)           │
└───────────────────────────────┬──────────────────────────────────┘
                                │
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                          API LAYER                               │
│   FastAPI + Pydantic:  /health  /predict  /cohort  /model-info   │
└───────────────────────────────┬──────────────────────────────────┘
                                │  HTTP / JSON
                                ▼
┌──────────────────────────────────────────────────────────────────┐
│                     REACT DASHBOARD (Nginx)                      │
│   Overview │ Single Student │ Cohort │ Model Performance         │
└──────────────────────────────────────────────────────────────────┘
```

---

## 🚀 Quick Start

### Prerequisites

- Python 3.12+
- Node.js 18+
- *(Optional)* Docker Desktop

### Local Development

```bash
# 1. Setup
python -m venv .venv
.venv\Scripts\activate          # Windows
# source .venv/bin/activate     # macOS / Linux
pip install -r requirements.txt

# 2. Generate data + train model
python scripts/generate_data.py
python scripts/train_models.py

# 3. Start the API (terminal 1)
python scripts/run_api.py

# 4. Start the frontend (terminal 2)
cd frontend
npm install
npm run dev
```

Then open **http://localhost:5173** 🎉

### 🐳 Docker (Optional)

```bash
docker compose up --build
```

Open **http://localhost:5173**. The API docs live at **http://localhost:8000/docs**.

### ✅ Run the Tests

```bash
pytest tests/ -v
```

---

## 📁 Project Structure

```
pilot-predictor/
├── src/
│   ├── data/
│   │   ├── generator.py          # Synthetic data generation
│   │   └── loader.py             # CSV loaders
│   ├── features/
│   │   └── engineer.py           # 24-feature engineering
│   ├── models/
│   │   ├── train.py              # 4-model comparison + training
│   │   └── predict.py            # Load model + predictions
│   ├── api/
│   │   ├── main.py               # FastAPI app
│   │   ├── routes.py             # Endpoints
│   │   └── schemas.py            # Pydantic models
│   └── utils/
│       ├── config.py             # Constants
│       └── logger.py             # Logging
├── scripts/
│   ├── generate_data.py          # CLI: generate CSVs
│   ├── train_models.py           # CLI: train models
│   └── run_api.py                # CLI: start server
├── tests/
│   ├── conftest.py               # Fixtures
│   ├── test_data.py              # Data integrity (13 tests)
│   ├── test_features.py          # Feature logic (8 tests)
│   ├── test_model.py             # Model behavior (6 tests)
│   └── test_api.py               # API contracts (8 tests)
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/           # Sidebar, TopBar, AppShell
│   │   │   ├── ui/               # Card, Button, Field, Badge, StatCard,
│   │   │   │                     # Skeleton, EmptyState, Toast
│   │   │   └── views/            # Overview, SingleStudent, Cohort,
│   │   │                         # ModelPerformance
│   │   ├── lib/                  # api.js, constants.js, utils.js
│   │   ├── App.jsx
│   │   └── index.css             # Tailwind v4 + design tokens
│   ├── Dockerfile
│   └── nginx.conf
├── models/
│   ├── model_v1.pkl              # Saved XGBoost model
│   └── model_metadata.json       # Threshold, features, test results
├── data/raw/                     # Generated CSVs (git-ignored)
├── docs/
│   ├── DATA_DICTIONARY.md
│   └── screenshots/
├── .github/workflows/tests.yml
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
└── README.md
```

---

## 🔌 API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/predict` | Predict failure risk for one student (accepts the 24 features) |
| `GET` | `/cohort` | Top 100 highest-risk students from the held-out cohort |
| `GET` | `/model-info` | ROC curve, confusion matrix, feature importance, model comparison |

📚 Interactive docs (Swagger UI): **http://localhost:8000/docs**

---

## 🧠 The Model

### Algorithms Benchmarked

Four algorithms were compared with **5-fold cross-validation**. The winner was chosen by **F1 on the failure class**, since missing a failing student is the costly mistake.

| Model | ROC-AUC | F1 (failure) |
|---|---|---|
| Logistic Regression | 0.9773 | 0.8966 |
| Random Forest | 0.9825 | 0.9024 |
| 🏆 **XGBoost** | 0.9814 | **0.9048** |
| Gradient Boosting | 0.9807 | 0.8718 |

Random Forest edges out XGBoost on AUC, but XGBoost wins on the metric that matters here.

### The 24 Features

| Group | Features |
|---|---|
| 🔴 **Error** (12) | `avg_errors` `max_errors` `min_errors` `std_errors` `median_errors` `total_errors` `error_per_difficulty` `error_times_difficulty` `spike_count` `errors_slope` `spike_ratio` `error_range` |
| 📡 **Telemetry** (8) | `avg_response_time` `std_response_time` `max_response_time` `avg_altitude_dev` `max_altitude_dev` `avg_decision_latency` `max_decision_latency` `avg_heading_dev` |
| 👤 **Background** (3) | `prior_flight_hours` `icao_english_level` `age` |

### Top 3 Most Important Features

| Rank | Feature | Importance |
|---|---|---|
| 🥇 | `avg_errors` | 35% |
| 🥈 | `total_errors` | 18% |
| 🥉 | `error_per_difficulty` | 10% |

---

## 🛠️ Tech Stack

### Backend
| Tool | Version | Purpose |
|---|---|---|
| Python | 3.12 | Language |
| FastAPI | 0.165 | API framework |
| Uvicorn | - | ASGI server |
| Pydantic | 2.14 | Request/response validation |
| scikit-learn | 1.9.1 | Baselines, metrics, CV |
| XGBoost | 3.4.1 | Production model |
| Pandas / NumPy | 3.1.1 / 2.5.5 | Data processing |
| joblib | 1.6 | Model persistence |
| Faker | 40.63 | Synthetic data generation |
| PyYAML | 6.0.4 | Configuration |

### Frontend
| Tool | Version | Purpose |
|---|---|---|
| React | 19.3.1 | UI library |
| Vite | 8.4.1 | Build tool |
| Tailwind CSS | 4.3.5 | Styling |
| Recharts | 3.11.3 | Charts |
| Lucide React | 1.89 | Icons |
| Inter + JetBrains Mono | - | Typography |

### Testing & DevOps
| Tool | Version | Purpose |
|---|---|---|
| pytest | 9.2.0 | 35 unit tests, all passing |
| GitHub Actions | - | CI (test + docker-build) |
| Docker + Compose | - | Containerization |
| Nginx | - | Serves the frontend production build |

---

## 🧪 Testing

**35 tests, all passing**, organized by what they protect:

| Suite | Tests | Covers |
|---|---|---|
| `test_data.py` | 13 | Data integrity and schema |
| `test_features.py` | 8 | Feature engineering logic |
| `test_model.py` | 6 | Model behavior and sanity checks |
| `test_api.py` | 8 | API contracts |

### 🔄 CI/CD

A GitHub Actions workflow runs on every push to `main` with two jobs:

- **`test`**: installs dependencies, generates data, trains the model, runs all 35 tests, and verifies **ROC-AUC > 0.90** as a regression guard
- **`docker-build`**: builds both Docker images to verify the project is deployable

Both jobs currently pass. See the [Actions tab](https://github.com/abderahmengamoudi/pilot-predictor/actions) for live status.

---

## 🗄️ The Data

The host institution does not currently have digitized training records, so the dataset is **100% synthetic**, generated with a domain-informed causal process rather than random noise.

| Entity | Volume |
|---|---|
| Students | 2,000 |
| Simulator sessions | ~84,000 |
| Checkpoint evaluations | 8,000 |
| Instructor interventions | ~600 |

The generator embeds a realistic early-warning signal: students who fail Checkpoint 4 make **~43% more errors** in Checkpoint 1 sessions than students who pass. The signal is intentionally moderate and realistic noise is preserved, so the model has to work to find it.

📖 Full schema: [`docs/DATA_DICTIONARY.md`](docs/DATA_DICTIONARY.md)

---

## ⚙️ Key Engineering Decisions

- 🏛️ **Layered architecture**: clean separation of `data` / `features` / `models` / `api` / `utils`
- 💾 **Model persistence**: train once with `joblib.dump`, load in the API (startup in ~3s vs ~8s if retraining)
- 🎛️ **Config centralization**: `src/utils/config.py` holds all constants
- ⚖️ **Class imbalance**: `scale_pos_weight` in XGBoost, balanced class weights in the other models
- 🎚️ **Threshold tuning**: **0.35** chosen to maximize F1 on the failure class, not the default 0.5
- 🔁 **Feature consistency**: the API recomputes derived features when needed (see Limitations)
- 🎲 **Causal synthetic data**: realistic relationships, not random noise
- 🔒 **Honest evaluation**: dashboard predictions are on 400 students the model never saw during training

---

## ⚠️ Limitations & Future Work

### Known Limitations

- **Synthetic data**: real institutional data would improve calibration
- **Distribution shift**: inputs outside the training distribution (e.g., `avg_response_time` < 2149 ms) can produce unpredictable predictions
- **Feature consistency**: `/predict` expects the caller to send internally consistent values (e.g., `avg_errors = total_errors / total_sessions`). A production version would accept raw session arrays and compute features server-side.

### 🔭 Roadmap

- [ ] LSTM on raw session sequences
- [ ] Survival analysis for time-to-failure
- [ ] NLP on instructor notes
- [ ] Real deployment to the cloud
- [ ] Validation on real institutional data

---

## 👨‍💻 Author

**Abderahmen Gamoudi**
Engineering Intern (1st → 2nd year, Data Science cycle) · 4DAS_I2
Summer 2026 internship at **Airline Flight Academy** (Tunisia) 🇹🇳

[![GitHub](https://img.shields.io/badge/GitHub-abderahmengamoudi-181717?logo=github)](https://github.com/abderahmengamoudi)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Connect-0A66C2?logo=linkedin)](https://www.linkedin.com/in/abderrahmen-gammoudi/)

This project was built as a 1st→2nd year internship project and demonstrates:

- Full-stack ML system design
- Test-driven development
- CI/CD with Docker
- Data leakage detection and prevention
- Distribution shift awareness
- Production-grade code organization

---

## 📄 License

Released under the [MIT License](LICENSE).

<div align="center">

**If this project helped or inspired you, consider giving it a ⭐**

</div>