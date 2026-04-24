"""Tests for the LLM response validation layer.

These tests exercise the path a reviewer will almost certainly ask about:
"what happens if the model returns malformed JSON or a label it shouldn't?".
"""

from __future__ import annotations

from app.services.llm_service import (
    LLMCallMetrics,
    _validate_answer,
    _validate_priority,
)


def _ok_metrics() -> LLMCallMetrics:
    return LLMCallMetrics(
        status="ok",
        latency_ms=123.4,
        cost_usd=0.0012,
        prompt_tokens=42,
        completion_tokens=18,
        total_tokens=60,
        provider_request_id="req_test",
        error=None,
    )


def test_valid_answer_json_parses_and_preserves_metrics() -> None:
    content = (
        '{"answer": "Reset the password from the locked-account flow.", '
        '"supporting_note": "Mirrors case #2."}'
    )
    result = _validate_answer(
        content, _ok_metrics(), grounded=True, prompt_kind="rag_answer"
    )
    assert result.metrics.status == "ok"
    assert result.answer.startswith("Reset the password")
    assert result.supporting_note == "Mirrors case #2."
    assert result.grounded is True


def test_malformed_answer_json_falls_back_to_malformed_status() -> None:
    content = "definitely not json"
    result = _validate_answer(
        content, _ok_metrics(), grounded=True, prompt_kind="rag_answer"
    )
    assert result.metrics.status == "malformed"
    assert result.answer is None
    assert "JSONDecodeError" in (result.metrics.error or "")
    # Cost and latency are preserved because the call itself succeeded.
    assert result.metrics.cost_usd == 0.0012
    assert result.metrics.latency_ms == 123.4


def test_answer_with_empty_string_fails_validation() -> None:
    content = '{"answer": "", "supporting_note": null}'
    result = _validate_answer(
        content, _ok_metrics(), grounded=False, prompt_kind="non_rag_answer"
    )
    assert result.metrics.status == "malformed"
    assert result.answer is None


def test_priority_with_bad_label_is_rejected() -> None:
    content = '{"label": "super-urgent", "confidence": 0.9}'
    result = _validate_priority(content, _ok_metrics(), prompt_kind="priority_zero_shot")
    assert result.metrics.status == "malformed"
    assert result.label is None


def test_priority_with_out_of_range_confidence_is_rejected() -> None:
    content = '{"label": "urgent", "confidence": 1.5}'
    result = _validate_priority(content, _ok_metrics(), prompt_kind="priority_zero_shot")
    assert result.metrics.status == "malformed"


def test_priority_valid_round_trip() -> None:
    content = (
        '{"label": "URGENT", "confidence": 0.8321, '
        '"rationale": "Account access blocker."}'
    )
    result = _validate_priority(content, _ok_metrics(), prompt_kind="priority_zero_shot")
    assert result.metrics.status == "ok"
    assert result.label == "urgent"
    assert result.confidence == 0.8321
    assert result.rationale == "Account access blocker."
