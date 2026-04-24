from __future__ import annotations

import json
import time
from functools import lru_cache
from typing import Any

from app.core.config import Settings, get_settings
from app.core.logging import get_logger
from app.services.llm_service import (
    generate_non_rag_answer,
    generate_rag_answer,
    predict_priority_with_llm,
    serialize_answer_result,
    serialize_priority_result,
)
from app.services.ml_service import (
    load_ml_reference_metrics,
    predict_priority_with_ml,
    serialize_ml_priority_result,
)
from app.services.recommendation_service import build_recommendation, serialize_recommendation
from app.services.retrieval_service import (
    RetrievalIndexNotReadyError,
    RetrievedTicket,
    query_similar_tickets,
    serialize_retrieved_tickets,
)

logger = get_logger("app.assist")

# Calibrated band for the "strong retrieval" badge. If the best-matching
# ticket lands under this, the evidence feels close enough to ground the
# RAG answer with confidence. Between this and ``retrieval_max_distance``
# we consider the retrieval "weak"; above the max we call it "empty".
STRONG_RETRIEVAL_DISTANCE = 0.9


@lru_cache
def _load_retrieval_metadata(metadata_path) -> dict[str, Any]:
    if not metadata_path.exists():
        return {}
    return json.loads(metadata_path.read_text(encoding="utf-8"))


def _retrieval_confidence(
    tickets: list[RetrievedTicket], *, max_distance: float
) -> tuple[str, float | None]:
    if not tickets:
        return "empty", None
    with_distance = [t.distance for t in tickets if t.distance is not None]
    if not with_distance:
        return "empty", None
    best = min(with_distance)
    if best <= STRONG_RETRIEVAL_DISTANCE:
        return "strong", best
    if best <= max_distance:
        return "weak", best
    return "empty", best


def _build_comparison_entries(
    *,
    rag_answer: dict[str, Any],
    non_rag_answer: dict[str, Any],
    ml_priority: dict[str, Any],
    llm_priority: dict[str, Any],
    ml_reference_metrics: dict[str, Any],
) -> list[dict[str, Any]]:
    return [
        {
            "component_key": "rag_answer",
            "label": "RAG Answer",
            "category": "answer_generation",
            "status": rag_answer["metrics"]["status"],
            "latency_ms": rag_answer["metrics"]["latency_ms"],
            "cost_usd": rag_answer["metrics"]["cost_usd"],
            "reference_accuracy": None,
            "reference_accuracy_label": None,
            "secondary_reference_value": None,
            "secondary_reference_label": None,
            "note": "No automatic answer-accuracy metric is computed for RAG generation in v1.",
        },
        {
            "component_key": "non_rag_answer",
            "label": "Non-RAG Answer",
            "category": "answer_generation",
            "status": non_rag_answer["metrics"]["status"],
            "latency_ms": non_rag_answer["metrics"]["latency_ms"],
            "cost_usd": non_rag_answer["metrics"]["cost_usd"],
            "reference_accuracy": None,
            "reference_accuracy_label": None,
            "secondary_reference_value": None,
            "secondary_reference_label": None,
            "note": "No automatic answer-accuracy metric is computed for non-RAG generation in v1.",
        },
        {
            "component_key": "ml_priority",
            "label": "ML Priority",
            "category": "priority_classification",
            "status": ml_priority["metrics"]["status"],
            "latency_ms": ml_priority["metrics"]["latency_ms"],
            "cost_usd": ml_priority["metrics"]["cost_usd"],
            "reference_accuracy": ml_reference_metrics.get("accuracy"),
            "reference_accuracy_label": "Offline test accuracy",
            "secondary_reference_value": ml_reference_metrics.get("f1_urgent"),
            "secondary_reference_label": "Offline urgent F1",
            "note": ml_reference_metrics.get("evaluation_note"),
        },
        {
            "component_key": "llm_priority",
            "label": "LLM Zero-Shot",
            "category": "priority_classification",
            "status": llm_priority["metrics"]["status"],
            "latency_ms": llm_priority["metrics"]["latency_ms"],
            "cost_usd": llm_priority["metrics"]["cost_usd"],
            "reference_accuracy": None,
            "reference_accuracy_label": None,
            "secondary_reference_value": None,
            "secondary_reference_label": None,
            "note": "No offline evaluation run is stored for the hosted zero-shot classifier in v1.",
        },
    ]


def run_assist_query(
    *,
    user_question: str,
    top_k: int,
    settings: Settings | None = None,
    correlation_id: str | None = None,
) -> dict[str, Any]:
    settings = settings or get_settings()
    overall_started_at = time.perf_counter()
    log_context: dict[str, Any] = {
        "question_preview": user_question[:120],
        "top_k": top_k,
    }
    if correlation_id:
        log_context["correlation_id"] = correlation_id
    logger.info("assist_query_started", extra=log_context)

    retrieval_started_at = time.perf_counter()
    try:
        retrieved_tickets = query_similar_tickets(user_question, top_k=top_k, settings=settings)
    except RetrievalIndexNotReadyError:
        logger.exception(
            "assist_query_retrieval_not_ready",
            extra={"correlation_id": correlation_id} if correlation_id else None,
        )
        raise
    retrieval_latency_ms = round((time.perf_counter() - retrieval_started_at) * 1000, 3)

    retrieval_confidence, best_distance = _retrieval_confidence(
        retrieved_tickets, max_distance=settings.retrieval_max_distance
    )

    rag_answer = generate_rag_answer(user_question, retrieved_tickets, settings=settings)
    non_rag_answer = generate_non_rag_answer(user_question, settings=settings)
    ml_priority = predict_priority_with_ml(user_question, settings=settings)
    llm_priority = predict_priority_with_llm(user_question, settings=settings)
    ml_reference_metrics = load_ml_reference_metrics(settings)
    recommendation = build_recommendation(
        retrieved_tickets=retrieved_tickets,
        rag_answer=rag_answer,
        non_rag_answer=non_rag_answer,
        ml_priority=ml_priority,
        llm_priority=llm_priority,
    )

    overall_latency_ms = round((time.perf_counter() - overall_started_at) * 1000, 3)
    retrieval_metadata = _load_retrieval_metadata(settings.retrieval_metadata_path)
    rag_answer_payload = serialize_answer_result(rag_answer)
    non_rag_answer_payload = serialize_answer_result(non_rag_answer)
    ml_priority_payload = serialize_ml_priority_result(ml_priority)
    llm_priority_payload = serialize_priority_result(llm_priority)
    comparison_entries = _build_comparison_entries(
        rag_answer=rag_answer_payload,
        non_rag_answer=non_rag_answer_payload,
        ml_priority=ml_priority_payload,
        llm_priority=llm_priority_payload,
        ml_reference_metrics=ml_reference_metrics,
    )

    response_payload = {
        "correlation_id": correlation_id,
        "user_question": user_question,
        "retrieval": {
            "tickets": serialize_retrieved_tickets(retrieved_tickets),
            "metrics": {
                "status": "ok",
                "latency_ms": retrieval_latency_ms,
                "cost_usd": 0.0,
                "error": None,
            },
            "result_count": len(retrieved_tickets),
            "distance_metric": retrieval_metadata.get("distance_metric"),
            "corpus_size": retrieval_metadata.get("retrieval_row_count"),
            "retrieval_confidence": retrieval_confidence,
            "best_distance": best_distance,
            "distance_threshold": float(settings.retrieval_max_distance),
        },
        "rag_answer": rag_answer_payload,
        "non_rag_answer": non_rag_answer_payload,
        "ml_priority": ml_priority_payload,
        "llm_priority": llm_priority_payload,
        "comparison": {
            "entries": comparison_entries,
        },
        "recommendation": serialize_recommendation(recommendation),
        "overall_metrics": {
            "latency_ms": overall_latency_ms,
        },
    }

    completion_context: dict[str, Any] = {
        "question_preview": user_question[:120],
        "retrieved_count": len(retrieved_tickets),
        "retrieval_confidence": retrieval_confidence,
        "retrieval_best_distance": best_distance,
        "overall_latency_ms": overall_latency_ms,
        "ml_label": ml_priority.label,
        "llm_label": llm_priority.label,
        "rag_status": rag_answer.metrics.status,
        "non_rag_status": non_rag_answer.metrics.status,
        "rag_answer_preview": (rag_answer.answer or "")[:160],
        "non_rag_answer_preview": (non_rag_answer.answer or "")[:160],
        "ml_confidence": ml_priority.confidence,
        "llm_confidence": llm_priority.confidence,
        "llm_total_cost_usd": sum(
            value
            for value in [
                rag_answer.metrics.cost_usd,
                non_rag_answer.metrics.cost_usd,
                llm_priority.metrics.cost_usd,
            ]
            if value is not None
        )
        or None,
    }
    if correlation_id:
        completion_context["correlation_id"] = correlation_id
    logger.info("assist_query_completed", extra=completion_context)
    return response_payload
