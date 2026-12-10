export const API_URL = "http://127.0.0.1:8000";

export const DEFAULT_FORM = {
  avg_errors: 2.0, max_errors: 5, min_errors: 0, std_errors: 1.2, median_errors: 2.0,
  avg_response_time: 2400, std_response_time: 400, avg_altitude_dev: 70,
  avg_decision_latency: 1.2, avg_heading_dev: 6, max_response_time: 3500,
  max_altitude_dev: 150, max_decision_latency: 2.5, total_errors: 22,
  total_sessions: 11, error_per_difficulty: 2.0, error_times_difficulty: 2.6,
  spike_count: 1, errors_slope: 0.0, spike_ratio: 0.09, error_range: 5,
  prior_flight_hours: 20, icao_english_level: 4, age: 24,
};

export const FORM_SECTIONS = [
  { title: "Errors", fields: ["avg_errors", "max_errors", "min_errors", "std_errors", "median_errors"] },
  { title: "Telemetry", fields: ["avg_response_time", "std_response_time", "avg_altitude_dev", "avg_decision_latency", "avg_heading_dev", "max_response_time", "max_altitude_dev", "max_decision_latency"] },
  { title: "Aggregates", fields: ["total_errors", "total_sessions", "error_per_difficulty", "error_times_difficulty", "spike_count", "errors_slope", "spike_ratio", "error_range"] },
  { title: "Background", fields: ["prior_flight_hours", "icao_english_level", "age"] },
];

export const RISK_COLORS = {
  HIGH: { text: "#f43f5e", bg: "rgba(244, 63, 94, 0.12)", border: "rgba(244, 63, 94, 0.3)" },
  MEDIUM: { text: "#f59e0b", bg: "rgba(245, 158, 11, 0.12)", border: "rgba(245, 158, 11, 0.3)" },
  LOW: { text: "#10b981", bg: "rgba(16, 185, 129, 0.12)", border: "rgba(16, 185, 129, 0.3)" },
};