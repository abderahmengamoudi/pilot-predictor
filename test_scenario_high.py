"""Scenario HIGH — expected ~85-95% risk."""

from src.models.predict import predict_risk

data = {
    "avg_errors": 2.3, "max_errors": 6, "min_errors": 1, "std_errors": 1.6,
    "median_errors": 2, "avg_response_time": 3900, "std_response_time": 900,
    "avg_altitude_dev": 55, "avg_decision_latency": 2.4, "avg_heading_dev": 4.5,
    "max_response_time": 5500, "max_altitude_dev": 125, "max_decision_latency": 3.8,
    "total_errors": 23, "total_sessions": 10, "error_per_difficulty": 1.8,
    "error_times_difficulty": 3.0, "spike_count": 3, "errors_slope": 0.15,
    "spike_ratio": 0.3, "error_range": 5, "prior_flight_hours": 8,
    "icao_english_level": 3, "age": 21,
}

result = predict_risk(data)
print(f"[HIGH SCENARIO]    Expected ~85-95%  | Actual: {result['failure_probability']*100:.1f}% -> {result['risk_level']}")