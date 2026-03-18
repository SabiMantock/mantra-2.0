from flask import jsonify, Response


def success_response(data: object, message: str = '', status_code: int = 200) -> Response:
    """
    Returns a standardised success JSON response matching the Mantra API contract.
    { "success": true, "data": ..., "message": "" }

    Args:
        data: The response payload.
        message: Optional human-readable message.
        status_code: HTTP status code (default 200).
    """
    return jsonify({'success': True, 'data': data, 'message': message}), status_code


def error_response(
    error: str,
    details: list | None = None,
    status_code: int = 400,
) -> Response:
    """
    Returns a standardised error JSON response matching the Mantra API contract.
    { "success": false, "error": "", "details": [] }

    Args:
        error: Human-readable error description.
        details: Optional list of validation error details.
        status_code: HTTP status code (default 400).
    """
    return jsonify({'success': False, 'error': error, 'details': details or []}), status_code
