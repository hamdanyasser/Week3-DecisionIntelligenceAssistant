"""Pydantic schemas for LLM JSON responses.

Every LLM call returns text that we *parse as JSON* and then *validate
against one of these schemas*. If validation fails the upstream service
renders a ``status="malformed"`` state instead of leaking garbage to the
frontend. This is the reviewer-friendly answer to "what if the model
returns nonsense?".
"""

from __future__ import annotations

from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator


class AnswerResponse(BaseModel):
    """Shape of the JSON the LLM is asked to return for answer blocks."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")

    answer: str = Field(min_length=1, max_length=4000)
    supporting_note: str | None = None

    @field_validator("supporting_note", mode="before")
    @classmethod
    def empty_string_to_none(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value


class PriorityResponse(BaseModel):
    """Shape of the JSON the LLM is asked to return for the urgency block."""

    model_config = ConfigDict(str_strip_whitespace=True, extra="ignore")

    label: Literal["urgent", "normal"]
    confidence: float = Field(ge=0.0, le=1.0)
    rationale: str | None = None

    @field_validator("label", mode="before")
    @classmethod
    def normalise_label(cls, value: object) -> object:
        if isinstance(value, str):
            return value.strip().lower()
        return value

    @field_validator("rationale", mode="before")
    @classmethod
    def empty_rationale(cls, value: object) -> object:
        if isinstance(value, str) and not value.strip():
            return None
        return value
