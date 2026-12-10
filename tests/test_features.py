"""Tests for feature engineering."""

import numpy as np


class TestEngineeredShape:
    def test_one_row_per_student(self, engineered_data):
        assert len(engineered_data) == 2000

    def test_all_feature_columns_present(self, engineered_data):
        from src.utils.config import FEATURE_COLUMNS
        for col in FEATURE_COLUMNS:
            assert col in engineered_data.columns, f"Missing feature: {col}"

    def test_no_nans_in_features(self, engineered_data):
        from src.utils.config import FEATURE_COLUMNS
        assert not engineered_data[FEATURE_COLUMNS].isnull().any().any()

    def test_target_is_binary(self, engineered_data):
        assert set(engineered_data["target"].unique()) == {0, 1}


class TestFeatureLogic:
    def test_error_range_consistency(self, engineered_data):
        # error_range should equal max_errors - min_errors
        computed = engineered_data["max_errors"] - engineered_data["min_errors"]
        assert np.allclose(engineered_data["error_range"], computed)

    def test_spike_ratio_range(self, engineered_data):
        assert (engineered_data["spike_ratio"] >= 0).all()
        assert (engineered_data["spike_ratio"] <= 1).all()

    def test_max_gte_mean(self, engineered_data):
        # max_errors should always be >= avg_errors
        assert (engineered_data["max_errors"] >= engineered_data["avg_errors"]).all()

    def test_median_between_min_and_max(self, engineered_data):
        assert (engineered_data["median_errors"] >= engineered_data["min_errors"]).all()
        assert (engineered_data["median_errors"] <= engineered_data["max_errors"]).all()

    def test_slope_computation(self):
        from src.features.engineer import _compute_slope
        import pandas as pd
        # Descending errors → negative slope
        df = pd.DataFrame({"session_number": [1, 2, 3, 4, 5],
                           "error_count": [5, 4, 3, 2, 1]})
        slope = _compute_slope(df)
        assert slope < 0

        # Ascending errors → positive slope
        df = pd.DataFrame({"session_number": [1, 2, 3, 4, 5],
                           "error_count": [1, 2, 3, 4, 5]})
        slope = _compute_slope(df)
        assert slope > 0