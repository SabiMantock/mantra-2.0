from flask import Blueprint
from app.utils.response import success_response

insights_bp = Blueprint('insights', __name__)


@insights_bp.get('/insights')
def list_insights():
    """
    Returns AI-generated financial insights for the authenticated user.
    Placeholder — full implementation in Phase 3.
    """
    return success_response([])
