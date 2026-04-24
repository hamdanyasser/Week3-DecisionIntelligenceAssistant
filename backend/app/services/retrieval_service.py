from __future__ import annotations

import json
import math
import shutil
import time
from dataclasses import asdict, dataclass
from datetime import datetime, timezone
from functools import lru_cache
from pathlib import Path
from typing import Any

import chromadb
import joblib
import numpy as np
import pandas as pd
from chromadb.api.models.Collection import Collection
from chromadb.config import Settings as ChromaSettings

from app.core.config import Settings, get_settings
from app.core.logging import get_logger
from app.services.retrieval_embeddings import (
    EMBEDDING_PIPELINE_NAME,
    build_retrieval_embedding_pipeline,
)
from app.utils.text import clean_support_text, normalize_whitespace

logger = get_logger("app.retrieval")

RETRIEVAL_REQUIRED_COLUMNS = [
    "ticket_id",
    "company_handle",
    "customer_author_id",
    "inbound_created_at",
    "first_reply_tweet_id",
    "first_reply_created_at",
    "response_time_minutes",
    "inbound_text_raw",
    "inbound_text_clean",
    "first_reply_text_raw",
    "first_reply_text_clean",
    "weak_priority_label",
    "weak_priority_signal",
]
RANDOM_SEED = 42


class RetrievalIndexNotReadyError(RuntimeError):
    pass


@dataclass(slots=True)
class RetrievedTicket:
    ticket_id: str
    company_handle: str
    inbound_text: str
    reply_text: str
    weak_priority_label: str
    weak_priority_signal: str
    response_time_minutes: float | None
    inbound_created_at: str | None
    first_reply_created_at: str | None
    distance: float | None
    rank: int
    low_similarity: bool = False


def load_processed_tickets(dataset_path: Path) -> pd.DataFrame:
    if not dataset_path.exists():
        raise FileNotFoundError(f"Processed dataset not found: {dataset_path}")

    dataframe = pd.read_csv(dataset_path, usecols=RETRIEVAL_REQUIRED_COLUMNS)
    for column in [
        "company_handle",
        "inbound_text_raw",
        "inbound_text_clean",
        "first_reply_text_raw",
        "first_reply_text_clean",
        "weak_priority_label",
        "weak_priority_signal",
        "inbound_created_at",
        "first_reply_created_at",
    ]:
        dataframe[column] = dataframe[column].fillna("").astype(str).map(normalize_whitespace)

    dataframe = dataframe[
        dataframe["inbound_text_clean"].ne("")
        & dataframe["inbound_text_raw"].ne("")
        & dataframe["first_reply_text_raw"].ne("")
    ].copy()
    dataframe.drop_duplicates(subset=["ticket_id"], keep="first", inplace=True)
    dataframe.reset_index(drop=True, inplace=True)
    return dataframe


def _allocate_sample_sizes(counts: pd.Series, total_limit: int) -> dict[str, int]:
    proportions = counts / counts.sum()
    exact_sizes = proportions * total_limit
    base_sizes = exact_sizes.apply(math.floor).astype(int)
    remainder = total_limit - int(base_sizes.sum())

    if remainder > 0:
        fractional_order = (exact_sizes - base_sizes).sort_values(ascending=False).index.tolist()
        for group_name in fractional_order[:remainder]:
            base_sizes[group_name] += 1

    return {group_name: int(size) for group_name, size in base_sizes.items() if size > 0}


def sample_retrieval_corpus(
    dataframe: pd.DataFrame,
    corpus_limit: int,
    random_state: int = RANDOM_SEED,
) -> pd.DataFrame:
    if corpus_limit <= 0 or corpus_limit >= len(dataframe):
        return dataframe.copy()

    counts = dataframe["company_handle"].value_counts().sort_index()
    requested_sizes = _allocate_sample_sizes(counts, total_limit=corpus_limit)
    sampled_frames: list[pd.DataFrame] = []

    for company_handle, frame in dataframe.groupby("company_handle", sort=True):
        requested_size = min(requested_sizes.get(company_handle, 0), len(frame))
        if requested_size <= 0:
            continue
        sampled_frames.append(frame.sample(n=requested_size, random_state=random_state))

    sampled = pd.concat(sampled_frames, axis=0)
    sampled.sort_values(["company_handle", "inbound_created_at", "ticket_id"], inplace=True)
    sampled.reset_index(drop=True, inplace=True)
    return sampled


def _sanitize_metadata(metadata: dict[str, Any]) -> dict[str, str | int | float | bool]:
    clean_metadata: dict[str, str | int | float | bool] = {}
    for key, value in metadata.items():
        if value is None:
            continue
        if isinstance(value, (np.integer, int)):
            clean_metadata[key] = int(value)
            continue
        if isinstance(value, (np.floating, float)):
            if math.isnan(float(value)):
                continue
            clean_metadata[key] = float(value)
            continue
        if isinstance(value, bool):
            clean_metadata[key] = value
            continue
        clean_metadata[key] = str(value)
    return clean_metadata


def _reset_collection(client: chromadb.ClientAPI, collection_name: str) -> Collection:
    try:
        client.delete_collection(name=collection_name)
    except Exception:
        pass

    return client.get_or_create_collection(
        name=collection_name,
        metadata={
            "hnsw:space": "cosine",
            "collection_kind": "ticket_level_support_retrieval",
        },
    )


def _create_persistent_client(persist_dir: Path) -> chromadb.ClientAPI:
    return chromadb.PersistentClient(
        path=str(persist_dir),
        settings=ChromaSettings(anonymized_telemetry=False),
    )


def _reset_persist_directory(persist_dir: Path) -> None:
    resolved_dir = persist_dir.resolve()
    if str(resolved_dir) == resolved_dir.anchor:
        raise ValueError(f"Refusing to remove unexpected root path: {resolved_dir}")

    resolved_dir.mkdir(parents=True, exist_ok=True)
    for child in resolved_dir.iterdir():
        if child.is_dir():
            shutil.rmtree(child)
        else:
            child.unlink()


def build_retrieval_index(settings: Settings | None = None) -> dict[str, Any]:
    settings = settings or get_settings()
    source_frame = load_processed_tickets(settings.processed_dataset_path)
    corpus_frame = sample_retrieval_corpus(source_frame, settings.retrieval_corpus_limit)

    embedding_inputs = corpus_frame["inbound_text_clean"].tolist()
    embedding_pipeline = build_retrieval_embedding_pipeline(random_state=RANDOM_SEED)

    fit_started_at = time.perf_counter()
    embeddings = embedding_pipeline.fit_transform(embedding_inputs)
    fit_seconds = round(time.perf_counter() - fit_started_at, 6)

    settings.retrieval_artifact_path.parent.mkdir(parents=True, exist_ok=True)
    _reset_persist_directory(settings.chroma_persist_dir)
    joblib.dump(embedding_pipeline, settings.retrieval_artifact_path, compress=3)

    client = _create_persistent_client(settings.chroma_persist_dir)
    collection = _reset_collection(client, settings.chroma_collection_name)

    index_started_at = time.perf_counter()
    ids = corpus_frame["ticket_id"].astype(str).tolist()
    documents = corpus_frame["inbound_text_raw"].astype(str).tolist()
    metadatas = [
        _sanitize_metadata(
            {
                "ticket_id": row["ticket_id"],
                "company_handle": row["company_handle"],
                "customer_author_id": row["customer_author_id"],
                "inbound_created_at": row["inbound_created_at"],
                "first_reply_tweet_id": row["first_reply_tweet_id"],
                "first_reply_created_at": row["first_reply_created_at"],
                "response_time_minutes": row["response_time_minutes"],
                "first_reply_text_raw": row["first_reply_text_raw"],
                "weak_priority_label": row["weak_priority_label"],
                "weak_priority_signal": row["weak_priority_signal"],
            }
        )
        for _, row in corpus_frame.iterrows()
    ]

    batch_size = max(1, min(settings.retrieval_batch_size, getattr(client, "max_batch_size", settings.retrieval_batch_size)))
    for start in range(0, len(corpus_frame), batch_size):
        stop = start + batch_size
        batch_embeddings = embeddings[start:stop].toarray().astype(np.float32)
        collection.add(
            ids=ids[start:stop],
            documents=documents[start:stop],
            metadatas=metadatas[start:stop],
            embeddings=batch_embeddings.tolist(),
        )

    index_seconds = round(time.perf_counter() - index_started_at, 6)
    metadata = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source_dataset_path": str(settings.processed_dataset_path),
        "retrieval_row_count": int(len(corpus_frame)),
        "source_row_count": int(len(source_frame)),
        "corpus_limit_requested": int(settings.retrieval_corpus_limit),
        "collection_name": settings.chroma_collection_name,
        "chroma_persist_dir": str(settings.chroma_persist_dir),
        "embedding_artifact_path": str(settings.retrieval_artifact_path),
        "embedding_pipeline_name": EMBEDDING_PIPELINE_NAME,
        "embedding_dimension": int(embeddings.shape[1]),
        "distance_metric": "cosine_distance",
        "fit_seconds": fit_seconds,
        "index_seconds": index_seconds,
        "company_distribution": corpus_frame["company_handle"].value_counts().sort_index().to_dict(),
        "label_distribution": corpus_frame["weak_priority_label"].value_counts().sort_index().to_dict(),
        "review_note": (
            "Retrieval uses a lightweight local TF-IDF embedding pipeline so the "
            "Chroma index stays reproducible without depending on remote model downloads."
        ),
    }
    settings.retrieval_metadata_path.parent.mkdir(parents=True, exist_ok=True)
    settings.retrieval_metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")

    logger.info(
        "retrieval_index_built",
        extra={
            "row_count": metadata["retrieval_row_count"],
            "embedding_dimension": metadata["embedding_dimension"],
            "fit_seconds": fit_seconds,
            "index_seconds": index_seconds,
            "collection_name": settings.chroma_collection_name,
        },
    )
    return metadata


@lru_cache
def _load_embedding_pipeline(artifact_path: Path):
    if not artifact_path.exists():
        raise RetrievalIndexNotReadyError(
            f"Retrieval embedding artifact not found at {artifact_path}. Build the index first."
        )
    return joblib.load(artifact_path)


@lru_cache
def _load_collection(persist_dir: Path, collection_name: str) -> Collection:
    client = _create_persistent_client(persist_dir)
    try:
        return client.get_collection(name=collection_name)
    except Exception as exc:
        raise RetrievalIndexNotReadyError(
            f"Chroma collection '{collection_name}' is not available under {persist_dir}."
        ) from exc


def query_similar_tickets(
    question: str,
    top_k: int,
    settings: Settings | None = None,
) -> list[RetrievedTicket]:
    settings = settings or get_settings()
    cleaned_question = clean_support_text(question)
    if not cleaned_question:
        return []

    embedding_pipeline = _load_embedding_pipeline(settings.retrieval_artifact_path)
    collection = _load_collection(settings.chroma_persist_dir, settings.chroma_collection_name)
    query_embedding = embedding_pipeline.transform([cleaned_question]).toarray()[0].astype(np.float32)

    result = collection.query(
        query_embeddings=[query_embedding.tolist()],
        n_results=max(1, top_k),
        include=["documents", "metadatas", "distances"],
    )

    ids = result.get("ids", [[]])[0]
    documents = result.get("documents", [[]])[0]
    metadatas = result.get("metadatas", [[]])[0]
    distances = result.get("distances", [[]])[0]

    threshold = float(settings.retrieval_max_distance)
    retrieved: list[RetrievedTicket] = []
    for index, ticket_id in enumerate(ids):
        metadata = metadatas[index] or {}
        distance_value = (
            round(float(distances[index]), 6)
            if index < len(distances) and distances[index] is not None
            else None
        )
        low_similarity = distance_value is not None and distance_value > threshold
        retrieved.append(
            RetrievedTicket(
                ticket_id=str(ticket_id),
                company_handle=str(metadata.get("company_handle", "")),
                inbound_text=str(documents[index] or ""),
                reply_text=str(metadata.get("first_reply_text_raw", "")),
                weak_priority_label=str(metadata.get("weak_priority_label", "")),
                weak_priority_signal=str(metadata.get("weak_priority_signal", "")),
                response_time_minutes=(
                    float(metadata["response_time_minutes"])
                    if metadata.get("response_time_minutes") not in (None, "")
                    else None
                ),
                inbound_created_at=str(metadata.get("inbound_created_at", "")) or None,
                first_reply_created_at=str(metadata.get("first_reply_created_at", "")) or None,
                distance=distance_value,
                rank=index + 1,
                low_similarity=low_similarity,
            )
        )

    logger.info(
        "retrieval_query_completed",
        extra={
            "top_k": top_k,
            "result_count": len(retrieved),
            "question_preview": cleaned_question[:120],
            "top_ticket_ids": [ticket.ticket_id for ticket in retrieved[:3]],
            "top_distances": [ticket.distance for ticket in retrieved[:3]],
        },
    )
    return retrieved


def serialize_retrieved_tickets(tickets: list[RetrievedTicket]) -> list[dict[str, Any]]:
    return [asdict(ticket) for ticket in tickets]
