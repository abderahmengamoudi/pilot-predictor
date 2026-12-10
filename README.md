# ✈️ Pilot Risk Predictor

An early-warning system for pilot training academies. Predicts which students are at risk of failing Checkpoint 4 based on their first training sessions, enabling instructors to intervene months before failure.

## 🎯 Problem

Pilot training academies lose significant resources when students fail final checkpoints. By the time failure is detected, thousands of euros and months of training have been wasted. There is currently no data-driven way to identify at-risk students early.

## 💡 Solution

This project provides:

1. A **synthetic data generator** that simulates realistic pilot training data (2,000 students, ~84,000 sessions).
2. A **machine learning model** (Random Forest, ROC-AUC 0.977) that predicts Checkpoint 4 failure from Checkpoint 1 metrics.
3. A **FastAPI backend** serving real-time predictions.
4. A **React dashboard** for instructors with single-student and cohort views.

## 📊 Results

| Metric | Value |
|---|---|
| Accuracy | 98% |
| ROC-AUC | 0.977 |
| Recall (failure class) | 0.91 |
| F1-score (failure class) | 0.90 |

Top predictive features:
1. `avg_errors` (39%) — average errors in Checkpoint 1
2. `std_errors` (23%) — variability of errors (inconsistency)
3. `max_errors` (20%) — worst single session

## 🏗️ Architecture
┌─────────────────┐ HTTP ┌─────────────────┐ in-process ┌──────────────┐
│ React Frontend │ ──────────────► │ FastAPI Server │ ────────────────► │ Random Forest│
│ (port 5173) │ ◄────────────── │ (port 8000) │ ◄──────────────── │ Model │
└─────────────────┘ JSON └─────────────────┘ proba └──────────────┘



## 🚀 How to Run

### Prerequisites
- Python 3.11+
- Node.js 18+
- (Optional) Docker Desktop

### Option A: Local Development

**1. Backend:**
```bash
python -m venv .venv
source .venv/bin/activate       # Windows: .venv\Scripts\activate
pip install -r requirements.txt
python generate_data.py          # generate synthetic dataset
python api.py                    # start FastAPI on port 8000


2. Frontend (new terminal):

bash
cd frontend
npm install
npm run dev                      # start React on port 5173
3. Open http://localhost:5173 in your browser.





Option B: Docker
bash
docker compose up --build
Then open http://localhost:5173.

📁 Project Structure
text
pilot-predictor/
├── generate_data.py         # Synthetic data generator
├── check.py                 # Sanity check script
├── model.py                 # ML training + evaluation
├── api.py                   # FastAPI backend
├── requirements.txt
├── docker-compose.yml
├── data/raw/                # Generated CSVs (git-ignored)
├── docs/
│   └── DATA_DICTIONARY.md   # Full data schema documentation
└── frontend/
    ├── src/App.jsx          # Dashboard UI
    └── package.json
⚠️ Important: Synthetic Data
The dataset used in this project is synthetic, generated with a domain-informed causal process. The host university does not currently have digitized training records. The schema and pipeline are designed so real data can be plugged in without any code changes. See docs/DATA_DICTIONARY.md for the full rationale and schema.

🧪 Evaluation Protocol
The model is evaluated on a held-out 20% of students that were never seen during training, using stratified split to preserve class balance. The cohort view in the dashboard only shows predictions on these held-out students, giving an honest estimate of real-world performance.

📚 Tech Stack
Data: Python, NumPy, Pandas, Faker

ML: scikit-learn (RandomForest), XGBoost

Backend: FastAPI, Uvicorn, Pydantic

Frontend: React 18, Vite, Recharts

Infrastructure: Docker, Docker Compose

👤 Author
[Abderrahmen Gammoudi]
Engineering Internship — [ESPRIT]
Summer [2026]

