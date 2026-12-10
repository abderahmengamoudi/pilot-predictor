"""Scenario LOW — expected ~1-5% risk."""

from src.models.predict import predict_risk

data = {
    "avg_errors": 0.3, "max_errors": 1, "min_errors": 0, "std_errors": 0.4,
    "median_errors": 0, "avg_response_time": 3200, "std_response_time": 700,
    "avg_altitude_dev": 32, "avg_decision_latency": 1.2, "avg_heading_dev": 2.0,
    "max_response_time": 4300, "max_altitude_dev": 70, "max_decision_latency": 2.0,
    "total_errors": 3, "total_sessions": 10, "error_per_difficulty": 0.25,
    "error_times_difficulty": 0.42, "spike_count": 0, "errors_slope": -0.05,
    "spike_ratio": 0, "error_range": 1, "prior_flight_hours": 40,
    "icao_english_level": 6, "age": 25,
}

result = predict_risk(data)
print(f"[LOW SCENARIO]     Expected ~1-5%   | Actual: {result['failure_probability']*100:.1f}% -> {result['risk_level']}")