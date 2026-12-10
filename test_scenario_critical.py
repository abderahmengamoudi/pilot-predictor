"""Scenario CRITICAL — expected ~95-100% risk."""

from src.models.predict import predict_risk

data = {
    "avg_errors": 4.5, "max_errors": 9, "min_errors": 2, "std_errors": 2.4,
    "median_errors": 4, "avg_response_time": 4500, "std_response_time": 1100,
    "avg_altitude_dev": 68, "avg_decision_latency": 2.8, "avg_heading_dev": 5.5,
    "max_response_time": 6200, "max_altitude_dev": 145, "max_decision_latency": 4.2,
    "total_errors": 45, "total_sessions": 10, "error_per_difficulty": 3.5,
    "error_times_difficulty": 5.8, "spike_count": 4, "errors_slope": 0.3,
    "spike_ratio": 0.4, "error_range": 7, "prior_flight_hours": 2,
    "icao_english_level": 3, "age": 20,
}

result = predict_risk(data)
print(f"[CRITICAL SCENARIO] Expected ~95-100% | Actual: {result['failure_probability']*100:.1f}% -> {result['risk_level']}")