import os
import psycopg2
from psycopg2.extensions import connection as PsycopgConnection


def get_connection() -> PsycopgConnection:
    """
    Creates and returns a new psycopg2 database connection.

    Reads DATABASE_URL from the environment — credentials are never hardcoded.
    The AI service operates with read-only access to the database.

    Returns:
        An open psycopg2 connection.

    Raises:
        KeyError: If DATABASE_URL is not set in the environment.
        psycopg2.OperationalError: If the connection cannot be established.
    """
    database_url = os.environ['DATABASE_URL']
    return psycopg2.connect(database_url)
