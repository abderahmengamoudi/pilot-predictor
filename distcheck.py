"""Distribution check — delete after use."""

from src.data.loader import load_raw_data
from src.features.engineer import engineer_features
from src.utils.config import RAW_DATA_DIR


def main():
    raw = load_raw_data(RAW_DATA_DIR)
    data = engineer_features(raw["sessions"], raw["students"], raw["evals"])

    print("=" * 60)
    print("FAIL students (target=1) — avg_errors distribution")
    print("=" * 60)
    fail = data[data["target"] == 1]
    print(fail["avg_errors"].describe().to_string())
    print()

    print("=" * 60)
    print("PASS students (target=0) — avg_errors distribution")
    print("=" * 60)
    pass_ = data[data["target"] == 0]
    print(pass_["avg_errors"].describe().to_string())
    print()

    print("=" * 60)
    print("Students with avg_errors > 1.3")
    print("=" * 60)
    above = data[data["avg_errors"] > 1.3]
    n_fail = (above["target"] == 1).sum()
    n_pass = (above["target"] == 0).sum()
    print(f"Total: {len(above)}")
    print(f"FAIL:  {n_fail} ({n_fail/len(above)*100:.1f}%)")
    print(f"PASS:  {n_pass} ({n_pass/len(above)*100:.1f}%)")
    print()

    print("=" * 60)
    print("Students with avg_errors > 2.0")
    print("=" * 60)
    above = data[data["avg_errors"] > 2.0]
    n_fail = (above["target"] == 1).sum()
    n_pass = (above["target"] == 0).sum()
    print(f"Total: {len(above)}")
    print(f"FAIL:  {n_fail} ({n_fail/len(above)*100:.1f}%)")
    print(f"PASS:  {n_pass} ({n_pass/len(above)*100:.1f}%)")
    print()

    print("=" * 60)
    print("Students with avg_errors > 2.5")
    print("=" * 60)
    above = data[data["avg_errors"] > 2.5]
    n_fail = (above["target"] == 1).sum()
    n_pass = (above["target"] == 0).sum()
    print(f"Total: {len(above)}")
    print(f"FAIL:  {n_fail} ({n_fail/len(above)*100:.1f}%)")
    print(f"PASS:  {n_pass} ({n_pass/len(above)*100:.1f}%)")


if __name__ == "__main__":
    main()