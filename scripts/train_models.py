"""CLI: train all models and save the best one."""

import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent))

from src.models.train import train_and_save


def main():
    print("=" * 60)
    print("  MODEL TRAINING PIPELINE")
    print("=" * 60)
    metadata = train_and_save()
    print("\n" + "=" * 60)
    print(f"  BEST MODEL: {metadata['algorithm']}")
    print(f"  Threshold : {metadata['threshold']:.2f}")
    print(f"  ROC-AUC   : {metadata['test_results'][metadata['algorithm']]['roc_auc']:.4f}")
    print(f"  F1 (fail) : {metadata['test_results'][metadata['algorithm']]['f1']:.4f}")
    print("=" * 60)


if __name__ == "__main__":
    main()