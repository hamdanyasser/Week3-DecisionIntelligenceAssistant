from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any, Sequence

from app.services.llm_service import AnswerGenerationResult, PriorityPredictionResult
from app.services.ml_service import MLPriorityPredictionResult
from app.services.retrieval_service import RetrievedTicket


@dataclass(slots=True)
class DeploymentRecommendation:
    title: str
    summary: str
    recommended_answer_strategy: str
    recommended_priority_strategy: str
    rationale_points: list[str]


def build_recommendation(
    *,
    retrieved_tickets: Sequence[RetrievedTicket],
    rag_answer: AnswerGenerationResult,
    non_rag_answer: AnswerGenerationResult,
    ml_priority: MLPriorityPredictionResult,
    llm_priority: PriorityPredictionResult,
) -> DeploymentRecommendation:
    answer_strategy = "RAG answer"
    if rag_answer.answer is None and non_rag_answer.answer:
        answer_strategy = "Non-RAG fallback"

    priority_strategy = "ML baseline"
    rationale_points = [
        "Use retrieval-backed answers when historical cases are available because they are easier to justify in review and demo.",
        "Keep the local ML model as the default priority layer because it is fast, cheap, and reproducible.",
    ]

    if len(retrieved_tickets) == 0:
        answer_strategy = "Non-RAG fallback"
        rationale_points.append(
            "If retrieval returns no useful cases, fall back to the general LLM answer and surface that evidence was weak."
        )

    if llm_priority.label is None:
        rationale_points.append(
            "Treat the LLM priority prediction as an optional comparison layer until hosted credentials are configured."
        )
    elif ml_priority.label == llm_priority.label:
        priority_strategy = "ML in production, LLM as audit"
        rationale_points.append(
            "The ML and LLM priority labels agree, so the LLM can act as a secondary confidence check rather than the primary gate."
        )
    else:
        priority_strategy = "ML default with human review on disagreements"
        rationale_points.append(
            "When ML and LLM disagree, route the ticket for manual review instead of trusting the more expensive model blindly."
        )

    summary = (
        "Default to the local ML baseline for urgency and use the RAG answer when retrieval finds relevant historical cases. "
        "Keep the LLM outputs as comparison signals because they are slower, externally dependent, and may be unavailable without provider setup."
    )
    return DeploymentRecommendation(
        title="Recommended v1 deployment posture",
        summary=summary,
        recommended_answer_strategy=answer_strategy,
        recommended_priority_strategy=priority_strategy,
        rationale_points=rationale_points,
    )


def serialize_recommendation(result: DeploymentRecommendation) -> dict[str, Any]:
    return asdict(result)
