import logging
import sys


def get_logger(name: str) -> logging.Logger:
    """
    Returns a configured logger instance with structured output.

    Args:
        name: The logger name — use __name__ from the calling module.

    Returns:
        A configured Logger instance.
    """
    logger = logging.getLogger(name)

    if not logger.handlers:
        handler = logging.StreamHandler(sys.stdout)
        handler.setFormatter(
            logging.Formatter('%(asctime)s %(levelname)s %(name)s %(message)s')
        )
        logger.addHandler(handler)

    logger.setLevel(logging.INFO)
    return logger
