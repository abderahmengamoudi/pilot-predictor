"""CLI script: generate synthetic pilot training data.

Usage:
    python scripts/generate_data.py
    python scripts/generate_data.py --n-students 3000
"""

import argparse
import sys
from pathlib import Path

# Make 'src' importable when running from project root
sys.path.insert(0, str(Path(__file__).parent.parent))

from src.data.generator import generate_all_data
from src.utils.config import N_STUDENTS


def main():
    parser = argparse.ArgumentParser(description="Generate synthetic pilot training data")
    parser.add_argument("--n-students", type=int, default=N_STUDENTS,
                        help=f"Number of students (default: {N_STUDENTS})")
    parser.add_argument("--seed", type=int, default=42, help="Random seed")
    args = parser.parse_args()

    stats = generate_all_data(n_students=args.n_students, seed=args.seed)

    print("\n=== DONE ===")
    for k, v in stats.items():
        if k == "pass_rate":
            print(f"  {k:15s}: {v:.1%}")
        else:
            print(f"  {k:15s}: {v}")


if __name__ == "__main__":
    main()