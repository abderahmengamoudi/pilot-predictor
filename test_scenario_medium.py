"""Scenario MEDIUM — expected ~30-50% risk."""

from src.models.predict import predict_risk

data = {
    "avg_errors": 1.7, "max_errors": 4, "min_errors": 0, "std_errors": 1.3,
    "median_errors": 2, "avg_response_time": 3650, "std_response_time": 880,
    "avg_altitude_dev": 48, "avg_decision_latency": 2.0, "avg_heading_dev": 3.5,
    "max_response_time": 5000, "max_altitude_dev": 100, "max_decision_latency": 3.0,
    "total_errors": 17, "total_sessions": 10, "error_per_difficulty": 1.3,
    "error_times_difficulty": 2.2, "spike_count": 2, "errors_slope": 0.05,
    "spike_ratio": 0.2, "error_range": 4, "prior_flight_hours": 12,
    "icao_english_level": 3, "age": 22,
}

result = predict_risk(data)
print(f"[MEDIUM SCENARIO]  Expected ~30-50%  | Actual: {result['failure_probability']*100:.1f}% -> {result['risk_level']}")