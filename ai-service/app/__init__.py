import logging
from flask import Flask
from app.routes.health import health_bp
from app.routes.insights import insights_bp


def create_app() -> Flask:
    """Flask application factory."""
    app = Flask(__name__)

    # Configure structured logging
    logging.basicConfig(
        level=logging.INFO,
        format='%(asctime)s %(levelname)s %(name)s %(message)s',
    )

    # Register blueprints
    app.register_blueprint(health_bp)
    app.register_blueprint(insights_bp, url_prefix='/api/v1')

    return app
