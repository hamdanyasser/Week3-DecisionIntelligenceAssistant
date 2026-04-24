from __future__ import annotations

from fastapi import APIRouter

from app.core.config import get_settings
from app.schemas.health import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    settings = get_settings()
    return HealthResponse(
        status="ok",
        service=settings.project_name,
        retrieval_ready=settings.retrieval_artifact_path.exists() and settings.chroma_persist_dir.exists(),
        ml_ready=settings.model_artifact_path.exists(),
        llm_configured=bool(settings.llm_api_key),
    )
