"""Simple logging setup for consistent output across the project."""

import logging
import sys


def get_logger(name: str, level: int = logging.INFO) -> logging.Logger:
    """Get a configured logger. Usage: logger = get_logger(__name__)"""
    logger = logging.getLogger(name)
    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(
            logging.Formatter("%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
                             datefmt="%H:%M:%S")
        )
        logger.addHandler(handler)
        logger.setLevel(level)
    return logger