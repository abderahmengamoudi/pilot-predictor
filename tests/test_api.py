"""Tests for the FastAPI endpoints."""

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from src.api.main import app
    return TestClient(app)


class TestHealth:
    def test_health_returns_ok(self, client):
        response = client.get("/health")
        assert response.status_code == 200
        assert response.json() == {"status": "ok"}


class TestPredictEndpoint:
    def test_valid_input(self, client, trained_model):
        payload = {
            "avg_errors": 1.0, "max_errors": 3, "min_errors": 0, "std_errors": 0.8,
            "median_errors": 1.0, "avg_response_time": 3200, "std_response_time": 700,
            "avg_altitude_dev": 40, "avg_decision_latency": 1.3, "avg_heading_dev": 3,
            "max_response_time": 4200, "max_altitude_dev": 80, "max_decision_latency": 2.2,
            "total_errors": 10, "total_sessions": 10, "error_per_difficulty": 0.8,
            "error_times_difficulty": 1.3, "spike_count": 0, "errors_slope": 0.0,
            "spike_ratio": 0.0, "error_range": 3, "prior_flight_hours": 20,
            "icao_english_level": 4, "age": 24,
        }
        response = client.post("/predict", json=payload)
        assert response.status_code == 200
        data = response.json()
        assert data["risk_level"] in ("LOW", "MEDIUM", "HIGH")
        assert 0.0 <= data["failure_probability"] <= 1.0

    def test_missing_field_returns_422(self, client):
        response = client.post("/predict", json={"avg_errors": 2.0})
        assert response.status_code == 422

    def test_negative_value_returns_422(self, client):
        payload = {
            "avg_errors": -1.0, "max_errors": 3, "min_errors": 0, "std_errors": 0.8,
            "median_errors": 1.0, "avg_response_time": 3200, "std_response_time": 700,
            "avg_altitude_dev": 40, "avg_decision_latency": 1.3, "avg_heading_dev": 3,
            "max_response_time": 4200, "max_altitude_dev": 80, "max_decision_latency": 2.2,
            "total_errors": 10, "total_sessions": 10, "error_per_difficulty": 0.8,
            "error_times_difficulty": 1.3, "spike_count": 0, "errors_slope": 0.0,
            "spike_ratio": 0.0, "error_range": 3, "prior_flight_hours": 20,
            "icao_english_level": 4, "age": 24,
        }
        response = client.post("/predict", json=payload)
        assert response.status_code == 422


class TestCohortEndpoint:
    def test_returns_students(self, client, trained_model):
        response = client.get("/cohort")
        assert response.status_code == 200
        data = response.json()
        assert "total_students" in data
        assert "high_risk_count" in data
        assert "students" in data
        assert isinstance(data["students"], list)
        assert 0 < len(data["students"]) <= 100

    def test_counts_sum_to_total(self, client, trained_model):
        response = client.get("/cohort")
        data = response.json()
        total = data["high_risk_count"] + data["medium_risk_count"] + data["low_risk_count"]
        assert total == data["total_students"]


class TestModelInfoEndpoint:
    def test_returns_model_info(self, client, trained_model):
        response = client.get("/model-info")
        assert response.status_code == 200
        data = response.json()
        assert "roc_curve" in data
        assert "confusion_matrix" in data
        assert "feature_importance" in data
        assert "metadata" in data