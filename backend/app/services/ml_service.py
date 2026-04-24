from __future__ import annotations

import json
import time
from dataclasses import asdict, dataclass
from functools import lru_cache
from pathlib import Path
from typing import Any

import joblib
import pandas as pd

from app.core.config import Settings, get_settings
from app.core.logging import get_logger
from app.utils.text import clean_support_text

logger = get_logger("app.ml")

TEXT_COLUMN = "inbound_text_clean"


class MLArtifactNotReadyError(RuntimeError):
    pass


@dataclass(slots=True)
class MLPriorityPredictionResult:
    label: str | None
    confidence: float | None
    model_name: str | None
    metrics: dict[str, Any]


@lru_cache
def _load_model(artifact_path: Path):
    if not artifact_path.exists():
        raise MLArtifactNotReadyError(f"ML artifact not found at {artifact_path}")
    return joblib.load(artifact_path)


@lru_cache
def _load_model_metadata(metadata_path: Path) -> dict[str, Any]:
    if not metadata_path.exists():
        return {}
    return json.loads(metadata_path.read_text(encoding="utf-8"))


def load_ml_reference_metrics(settings: Settings | None = None) -> dict[str, Any]:
    settings = settings or get_settings()
    metadata = _load_model_metadata(settings.model_metadata_path)
    chosen_model = metadata.get("chosen_model")
    for result in metadata.get("model_results", []):
        if result.get("model_name") != chosen_model:
            continue

        test_metrics = result.get("test_metrics", {})
        return {
            "model_name": chosen_model,
            "reference_split": "test",
            "accuracy": test_metrics.get("accuracy"),
            "balanced_accuracy": test_metrics.get("balanced_accuracy"),
            "f1_urgent": test_metrics.get("f1_urgent"),
            "precision_urgent": test_metrics.get("precision_urgent"),
            "recall_urgent": test_metrics.get("recall_urgent"),
            "evaluation_note": (
                "Reference metrics come from the offline weak-label test split, not from live API traffic."
            ),
        }

    return {
        "model_name": chosen_model,
        "reference_split": None,
        "accuracy": None,
        "balanced_accuracy": None,
        "f1_urgent": None,
        "precision_urgent": None,
        "recall_urgent": None,
        "evaluation_note": "No offline reference metrics were found for the saved ML artifact.",
    }


def predict_priority_with_ml(
    user_question: str,
    settings: Settings | None = None,
) -> MLPriorityPredictionResult:
    settings = settings or get_settings()
    model = _load_model(settings.model_artifact_path)
    metadata = _load_model_metadata(settings.model_metadata_path)
    cleaned_question = clean_support_text(user_question)
    features = pd.DataFrame({TEXT_COLUMN: [cleaned_question]})

    started_at = time.perf_counter()
    predicted_label = str(model.predict(features)[0])
    latency_ms = round((time.perf_counter() - started_at) * 1000, 3)

    confidence = None
    if hasattr(model, "predict_proba"):
        probabilities = model.predict_proba(features)[0]
        confidence = round(float(max(probabilities)), 4)

    logger.info(
        "ml_priority_completed",
        extra={
            "label": predicted_label,
            "confidence": confidence,
            "latency_ms": latency_ms,
        },
    )
    return MLPriorityPredictionResult(
        label=predicted_label,
        confidence=confidence,
        model_name=metadata.get("chosen_model"),
        metrics={
            "status": "ok",
            "latency_ms": latency_ms,
            "cost_usd": 0.0,
            "error": None,
        },
    )


def serialize_ml_priority_result(result: MLPriorityPredictionResult) -> dict[str, Any]:
    return asdict(result)
