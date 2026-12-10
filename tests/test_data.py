"""Tests for data integrity — shapes, columns, ranges."""

import pytest


class TestStudents:
    def test_count(self, raw_data):
        assert len(raw_data["students"]) == 2000

    def test_columns(self, raw_data):
        expected = {"student_id", "name", "enrollment_date", "age",
                    "prior_flight_hours", "icao_english_level", "background"}
        assert expected.issubset(set(raw_data["students"].columns))

    def test_unique_ids(self, raw_data):
        assert raw_data["students"]["student_id"].is_unique

    def test_icao_range(self, raw_data):
        assert raw_data["students"]["icao_english_level"].between(3, 6).all()

    def test_prior_hours_non_negative(self, raw_data):
        assert (raw_data["students"]["prior_flight_hours"] >= 0).all()


class TestSessions:
    def test_columns(self, raw_data):
        expected = {"session_id", "student_id", "date", "scenario_type",
                    "error_count", "response_time_avg_ms", "checkpoint_block"}
        assert expected.issubset(set(raw_data["sessions"].columns))

    def test_checkpoint_blocks(self, raw_data):
        assert set(raw_data["sessions"]["checkpoint_block"].unique()) == {1, 2, 3, 4}

    def test_error_count_non_negative(self, raw_data):
        assert (raw_data["sessions"]["error_count"] >= 0).all()


class TestEvaluations:
    def test_columns(self, raw_data):
        expected = {"eval_id", "student_id", "checkpoint_number", "passed", "score"}
        assert expected.issubset(set(raw_data["evals"].columns))

    def test_four_evals_per_student(self, raw_data):
        counts = raw_data["evals"].groupby("student_id").size()
        assert (counts == 4).all()

    def test_score_range(self, raw_data):
        assert raw_data["evals"]["score"].between(0, 100).all()


class TestSignal:
    def test_failed_students_have_more_errors(self, raw_data):
        sessions = raw_data["sessions"]
        evals = raw_data["evals"]

        early = sessions[sessions["checkpoint_block"] == 1]
        avg_early = early.groupby("student_id")["error_count"].mean().reset_index()
        avg_early.columns = ["student_id", "avg_errors"]

        final = evals[evals["checkpoint_number"] == 4][["student_id", "passed"]]
        merged = avg_early.merge(final, on="student_id")

        failed_avg = merged[~merged["passed"]]["avg_errors"].mean()
        passed_avg = merged[merged["passed"]]["avg_errors"].mean()

        assert failed_avg > passed_avg, (
            f"Failed students should have more errors. "
            f"Failed: {failed_avg:.2f}, Passed: {passed_avg:.2f}"
        )

    def test_failure_rate_reasonable(self, raw_data):
        final = raw_data["evals"][raw_data["evals"]["checkpoint_number"] == 4]
        fail_rate = (~final["passed"]).mean()
        assert 0.05 < fail_rate < 0.20, f"Failure rate should be 5-20%, got {fail_rate:.2%}"