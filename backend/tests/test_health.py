from app.core.config import get_settings

from tests.conftest import build_test_client


def test_health_endpoint_reports_service_flags() -> None:
    client = build_test_client()

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    payload = response.json()
    settings = get_settings()
    assert payload["status"] == "ok"
    assert payload["service"] == settings.project_name
    assert payload["retrieval_ready"] is True
    assert payload["ml_ready"] is True
