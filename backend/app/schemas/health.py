from __future__ import annotations

from pydantic import BaseModel


class HealthResponse(BaseModel):
    status: str
    service: str
    retrieval_ready: bool
    ml_ready: bool
    llm_configured: bool
