import logging
from datetime import datetime, timezone

logger = logging.getLogger(__name__)


def run_daily_batch(user_id: str) -> dict:
    """
    Runs the daily financial analysis batch job for a single user.

    Analyses the user's transaction history and generates actionable insights.
    All monetary values must be handled as integers (pence/cents) — never floats.

    This function is idempotent — running it twice for the same user on the
    same day must not produce duplicate insights.

    This is a skeleton — full implementation in Phase 3.

    Args:
        user_id: The UUID of the user to analyse.

    Returns:
        A dict containing the list of generated insights and job metadata.
    """
    start_time = datetime.now(timezone.utc)
    logger.info('Starting daily batch for user %s', user_id)

    # Phase 3 will implement:
    # 1. Load user transactions (read-only)
    # 2. Run spending pattern analysis
    # 3. Detect anomalies
    # 4. Generate budget alerts
    # 5. Identify saving opportunities
    insights: list[dict] = []

    end_time = datetime.now(timezone.utc)
    duration_ms = int((end_time - start_time).total_seconds() * 1000)

    logger.info(
        'Completed daily batch for user %s — %d insights generated in %dms',
        user_id,
        len(insights),
        duration_ms,
    )

    return {
        'user_id': user_id,
        'insights': insights,
        'generated_at': end_time.isoformat(),
        'duration_ms': duration_ms,
    }
