"""Pydantic schemas for API request/response validation."""

from pydantic import BaseModel, Field


class StudentData(BaseModel):
    """Input for /predict endpoint — 24 features."""
    avg_errors: float = Field(..., ge=0)
    max_errors: float = Field(..., ge=0)
    min_errors: float = Field(..., ge=0)
    std_errors: float = Field(..., ge=0)
    median_errors: float = Field(..., ge=0)
    avg_response_time: float = Field(..., ge=0)
    std_response_time: float = Field(..., ge=0)
    avg_altitude_dev: float = Field(..., ge=0)
    avg_decision_latency: float = Field(..., ge=0)
    avg_heading_dev: float = Field(..., ge=0)
    total_errors: float = Field(..., ge=0)
    total_sessions: float = Field(..., ge=1)
    error_per_difficulty: float = Field(..., ge=0)
    error_times_difficulty: float = Field(..., ge=0)
    spike_count: float = Field(..., ge=0)
    max_response_time: float = Field(..., ge=0)
    max_altitude_dev: float = Field(..., ge=0)
    max_decision_latency: float = Field(..., ge=0)
    errors_slope: float
    spike_ratio: float = Field(..., ge=0, le=1)
    error_range: float = Field(..., ge=0)
    prior_flight_hours: float = Field(..., ge=0)
    icao_english_level: int = Field(..., ge=1, le=6)
    age: int = Field(..., ge=16, le=80)


class PredictionResponse(BaseModel):
    risk_level: str
    failure_probability: float
    message: str