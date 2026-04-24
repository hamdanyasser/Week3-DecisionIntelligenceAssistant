from __future__ import annotations

import uuid

from fastapi import APIRouter, HTTPException, Response, status

from app.core.logging import get_logger
from app.schemas.assist import AssistQueryRequest, AssistQueryResponse
from app.services.assist_service import run_assist_query
from app.services.ml_service import MLArtifactNotReadyError
from app.services.retrieval_service import RetrievalIndexNotReadyError

router = APIRouter(prefix="/assist", tags=["assist"])
logger = get_logger("app.router.assist")


@router.post("/query", response_model=AssistQueryResponse)
def assist_query(payload: AssistQueryRequest, response: Response) -> AssistQueryResponse:
    correlation_id = uuid.uuid4().hex
    # Surface the id to the client on both success and error paths so any
    # failure the user sees can be cross-referenced against the structured
    # logs. Same id is attached to every log entry inside the run.
    response.headers["X-Correlation-Id"] = correlation_id

    try:
        response_payload = run_assist_query(
            user_question=payload.question,
            top_k=payload.top_k,
            correlation_id=correlation_id,
        )
    except RetrievalIndexNotReadyError as exc:
        logger.warning(
            "assist_query_retrieval_not_ready",
            extra={"correlation_id": correlation_id},
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Retrieval index is not ready. Build the Chroma index before querying.",
        ) from exc
    except MLArtifactNotReadyError as exc:
        logger.warning(
            "assist_query_ml_not_ready",
            extra={"correlation_id": correlation_id},
        )
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="ML baseline artifact is not ready. Train the baseline model before querying.",
        ) from exc
    except Exception as exc:
        logger.exception(
            "assist_query_failed",
            extra={"correlation_id": correlation_id},
        )
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="The assistant could not complete the request.",
        ) from exc

    return AssistQueryResponse.model_validate(response_payload)
