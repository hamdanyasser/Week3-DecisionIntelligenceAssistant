from __future__ import annotations

from pydantic import BaseModel, ConfigDict, Field


class MetricsSchema(BaseModel):
    status: str
    latency_ms: float | None = None
    cost_usd: float | None = None
    error: str | None = None
    prompt_tokens: int | None = None
    completion_tokens: int | None = None
    total_tokens: int | None = None
    provider_request_id: str | None = None


class RetrievedTicketSchema(BaseModel):
    ticket_id: str
    company_handle: str
    inbound_text: str
    reply_text: str
    weak_priority_label: str
    weak_priority_signal: str
    response_time_minutes: float | None = None
    inbound_created_at: str | None = None
    first_reply_created_at: str | None = None
    distance: float | None = None
    rank: int
    low_similarity: bool = False


class RetrievalBlockSchema(BaseModel):
    tickets: list[RetrievedTicketSchema]
    metrics: MetricsSchema
    result_count: int
    distance_metric: str | None = None
    corpus_size: int | None = None
    retrieval_confidence: str = "empty"
    best_distance: float | None = None
    distance_threshold: float | None = None


class AnswerBlockSchema(BaseModel):
    answer: str | None = None
    supporting_note: str | None = None
    grounded: bool
    metrics: MetricsSchema


class PriorityBlockSchema(BaseModel):
    label: str | None = None
    confidence: float | None = None
    rationale: str | None = None
    metrics: MetricsSchema


class MLPriorityBlockSchema(BaseModel):
    label: str | None = None
    confidence: float | None = None
    model_name: str | None = None
    metrics: MetricsSchema


class ComparisonEntrySchema(BaseModel):
    component_key: str
    label: str
    category: str
    status: str
    latency_ms: float | None = None
    cost_usd: float | None = None
    reference_accuracy: float | None = None
    reference_accuracy_label: str | None = None
    secondary_reference_value: float | None = None
    secondary_reference_label: str | None = None
    note: str | None = None


class ComparisonBlockSchema(BaseModel):
    entries: list[ComparisonEntrySchema]


class RecommendationSchema(BaseModel):
    title: str
    summary: str
    recommended_answer_strategy: str
    recommended_priority_strategy: str
    rationale_points: list[str]


class OverallMetricsSchema(BaseModel):
    latency_ms: float


class AssistQueryRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    question: str = Field(min_length=5, max_length=500)
    top_k: int = Field(default=5, ge=1, le=8)


class AssistQueryResponse(BaseModel):
    correlation_id: str | None = None
    user_question: str
    retrieval: RetrievalBlockSchema
    rag_answer: AnswerBlockSchema
    non_rag_answer: AnswerBlockSchema
    ml_priority: MLPriorityBlockSchema
    llm_priority: PriorityBlockSchema
    comparison: ComparisonBlockSchema
    recommendation: RecommendationSchema
    overall_metrics: OverallMetricsSchema
