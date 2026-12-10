"""Tests for the trained model."""

import numpy as np


class TestModelArtifacts:
    def test_model_loads(self, trained_model):
        model, metadata = trained_model
        assert model is not None
        assert metadata is not None

    def test_metadata_has_required_keys(self, trained_model):
        _, metadata = trained_model
        for key in ["algorithm", "threshold", "features", "test_results"]:
            assert key in metadata

    def test_feature_count_matches(self, trained_model):
        from src.utils.config import FEATURE_COLUMNS
        _, metadata = trained_model
        assert len(metadata["features"]) == len(FEATURE_COLUMNS)


class TestModelPredictions:
    def test_predict_low_risk(self, trained_model):
        from src.models.predict import predict_risk
        result = predict_risk({
            "avg_errors": 0.5, "max_errors": 2, "min_errors": 0, "std_errors": 0.5,
            "median_errors": 0.5, "avg_response_time": 3300, "std_response_time": 750,
            "avg_altitude_dev": 35, "avg_decision_latency": 1.4, "avg_heading_dev": 2.5,
            "max_response_time": 4400, "max_altitude_dev": 75, "max_decision_latency": 2.3,
            "total_errors": 5, "total_sessions": 10, "error_per_difficulty": 0.4,
            "error_times_difficulty": 0.65, "spike_count": 0, "errors_slope": -0.03,
            "spike_ratio": 0.0, "error_range": 2, "prior_flight_hours": 20,
            "icao_english_level": 4, "age": 24,
        })
        assert result["risk_level"] == "LOW"
        assert result["failure_probability"] < 0.35

    def test_predict_high_risk(self, trained_model):
        from src.models.predict import predict_risk
        result = predict_risk({
            "avg_errors": 2.5, "max_errors": 6, "min_errors": 1, "std_errors": 1.6,
            "median_errors": 2.5, "avg_response_time": 3800, "std_response_time": 900,
            "avg_altitude_dev": 55, "avg_decision_latency": 2.2, "avg_heading_dev": 4.5,
            "max_response_time": 5500, "max_altitude_dev": 120, "max_decision_latency": 3.5,
            "total_errors": 25, "total_sessions": 10, "error_per_difficulty": 2.0,
            "error_times_difficulty": 3.2, "spike_count": 2, "errors_slope": 0.15,
            "spike_ratio": 0.2, "error_range": 5, "prior_flight_hours": 8,
            "icao_english_level": 3, "age": 22,
        })
        assert result["risk_level"] == "HIGH"
        assert result["failure_probability"] > 0.35

    def test_predict_returns_all_fields(self, trained_model):
        from src.models.predict import predict_risk
        result = predict_risk({
            "avg_errors": 1.0, "max_errors": 3, "min_errors": 0, "std_errors": 0.8,
            "median_errors": 1.0, "avg_response_time": 3200, "std_response_time": 700,
            "avg_altitude_dev": 40, "avg_decision_latency": 1.3, "avg_heading_dev": 3,
            "max_response_time": 4200, "max_altitude_dev": 80, "max_decision_latency": 2.2,
            "total_errors": 10, "total_sessions": 10, "error_per_difficulty": 0.8,
            "error_times_difficulty": 1.3, "spike_count": 0, "errors_slope": 0.0,
            "spike_ratio": 0.0, "error_range": 3, "prior_flight_hours": 20,
            "icao_english_level": 4, "age": 24,
        })
        assert "risk_level" in result
        assert "failure_probability" in result
        assert "message" in result
        assert 0.0 <= result["failure_probability"] <= 1.0