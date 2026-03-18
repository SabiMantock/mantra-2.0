import pytest
from app import create_app


@pytest.fixture
def client():
    """Create a test client for the Flask app."""
    app = create_app()
    app.config['TESTING'] = True
    with app.test_client() as test_client:
        yield test_client


def test_health_returns_ok(client):
    """GET /health should return 200 with success: True and status: ok."""
    response = client.get('/health')
    data = response.get_json()

    assert response.status_code == 200
    assert data['success'] is True
    assert data['data']['status'] == 'ok'
