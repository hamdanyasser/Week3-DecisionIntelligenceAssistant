from app.services.retrieval_service import RetrievalIndexNotReadyError

from tests.conftest import build_test_client


def test_assist_query_rejects_short_question() -> None:
    client = build_test_client()

    response = client.post(
        "/api/v1/assist/query",
        json={"question": "hey", "top_k": 3},
    )

    assert response.status_code == 422


def test_assist_query_returns_service_unavailable_when_retrieval_is_missing(monkeypatch) -> None:
    def raise_not_ready(*args, **kwargs):
        raise RetrievalIndexNotReadyError("index missing")

    monkeypatch.setattr("app.routers.assist.run_assist_query", raise_not_ready)
    client = build_test_client()

    response = client.post(
        "/api/v1/assist/query",
        json={"question": "My account is locked and I cannot sign in.", "top_k": 3},
    )

    assert response.status_code == 503
    assert "Retrieval index is not ready" in response.json()["detail"]


def test_assist_query_returns_expected_shape(monkeypatch) -> None:
    def fake_run_assist_query(*args, **kwargs):
        return {
            "user_question": "My account is locked and I cannot sign in.",
            "retrieval": {
                "tickets": [],
                "metrics": {
                    "status": "ok",
                    "latency_ms": 12.3,
                    "cost_usd": 0.0,
                    "error": None,
                },
                "result_count": 0,
                "distance_metric": "cosine_distance",
                "corpus_size": 20000,
            },
            "rag_answer": {
                "answer": None,
                "supporting_note": None,
                "grounded": True,
                "metrics": {
                    "status": "unavailable",
                    "latency_ms": None,
                    "cost_usd": None,
                    "error": "LLM_API_KEY is not configured.",
                },
            },
            "non_rag_answer": {
                "answer": None,
                "supporting_note": None,
                "grounded": False,
                "metrics": {
                    "status": "unavailable",
                    "latency_ms": None,
                    "cost_usd": None,
                    "error": "LLM_API_KEY is not configured.",
                },
            },
            "ml_priority": {
                "label": "urgent",
                "confidence": 0.95,
                "model_name": "logistic_regression",
                "metrics": {
                    "status": "ok",
                    "latency_ms": 3.0,
                    "cost_usd": 0.0,
                    "error": None,
                },
            },
            "llm_priority": {
                "label": None,
                "confidence": None,
                "rationale": None,
                "metrics": {
                    "status": "unavailable",
                    "latency_ms": None,
                    "cost_usd": None,
                    "error": "LLM_API_KEY is not configured.",
                },
            },
            "comparison": {
                "entries": [
                    {
                        "component_key": "ml_priority",
                        "label": "ML Priority",
                        "category": "priority_classification",
                        "status": "ok",
                        "latency_ms": 3.0,
                        "cost_usd": 0.0,
                        "reference_accuracy": 0.994857,
                        "reference_accuracy_label": "Offline test accuracy",
                        "secondary_reference_value": 0.932633,
                        "secondary_reference_label": "Offline urgent F1",
                        "note": "Reference metrics come from the offline weak-label test split, not from live API traffic.",
                    }
                ]
            },
            "recommendation": {
                "title": "Recommended v1 deployment posture",
                "summary": "Use the local ML baseline and only rely on hosted LLMs as comparison tools.",
                "recommended_answer_strategy": "RAG answer",
                "recommended_priority_strategy": "ML baseline",
                "rationale_points": ["Local ML is cheaper."],
            },
            "overall_metrics": {
                "latency_ms": 220.0,
            },
        }

    monkeypatch.setattr("app.routers.assist.run_assist_query", fake_run_assist_query)
    client = build_test_client()

    response = client.post(
        "/api/v1/assist/query",
        json={"question": "My account is locked and I cannot sign in.", "top_k": 3},
    )

    assert response.status_code == 200
    payload = response.json()
    assert payload["ml_priority"]["label"] == "urgent"
    assert payload["retrieval"]["distance_metric"] == "cosine_distance"
    assert payload["recommendation"]["recommended_priority_strategy"] == "ML baseline"
