from flask import Blueprint
from app.utils.response import success_response

health_bp = Blueprint('health', __name__)


@health_bp.get('/health')
def health_check():
    """Service health check endpoint."""
    return success_response({'status': 'ok'})
