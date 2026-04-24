from functools import lru_cache
from pathlib import Path
from typing import Annotated, Optional

from pydantic import field_validator
from pydantic_settings import BaseSettings, NoDecode, SettingsConfigDict

REPO_ROOT = Path(__file__).resolve().parents[3]


class Settings(BaseSettings):
    project_name: str = "Decision Intelligence Assistant API"
    environment: str = "development"
    api_v1_prefix: str = "/api/v1"
    log_level: str = "INFO"
    log_file_path: Optional[Path] = None
    cors_origins: Annotated[list[str], NoDecode] = ["http://localhost:5173"]

    kaggle_username: Optional[str] = None
    kaggle_key: Optional[str] = None

    llm_base_url: str = "https://api.openai.com/v1"
    llm_api_key: Optional[str] = None
    llm_model: str = "gpt-4.1-mini"
    llm_input_price_per_1k_tokens: Optional[float] = None
    llm_output_price_per_1k_tokens: Optional[float] = None
    llm_timeout_seconds: float = 30.0

    chroma_persist_dir: Path = REPO_ROOT / "storage" / "chroma"
    chroma_collection_name: str = "twcs_support_pairs_v1"
    processed_dataset_path: Path = REPO_ROOT / "data" / "processed" / "twcs_support_pairs_v1.csv"
    model_artifact_path: Path = REPO_ROOT / "artifacts" / "ml" / "baseline.joblib"
    model_metadata_path: Path = REPO_ROOT / "artifacts" / "ml" / "baseline_metadata.json"
    retrieval_artifact_path: Path = REPO_ROOT / "artifacts" / "retrieval" / "embedding_pipeline.joblib"
    retrieval_metadata_path: Path = REPO_ROOT / "artifacts" / "retrieval" / "index_metadata.json"
    retrieval_corpus_limit: int = 20000
    retrieval_batch_size: int = 500
    retrieval_top_k: int = 5
    # Above this L2 distance on TF-IDF, a retrieved ticket is flagged
    # ``low_similarity`` so the UI can visibly degrade it and the RAG
    # answer can mark itself ungrounded. Calibrated offline against the
    # 90th-percentile nearest-neighbor distance for in-corpus queries.
    retrieval_max_distance: float = 1.15

    model_config = SettingsConfigDict(
        env_file=(".env", "../.env", "../../.env"),
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
        protected_namespaces=("settings_",),
    )

    @field_validator("cors_origins", mode="before")
    @classmethod
    def parse_cors_origins(cls, value: str | list[str] | None) -> list[str]:
        if value is None:
            return []
        if isinstance(value, str):
            return [item.strip() for item in value.split(",") if item.strip()]
        return value

    @field_validator(
        "llm_api_key",
        "llm_input_price_per_1k_tokens",
        "llm_output_price_per_1k_tokens",
        "log_file_path",
        mode="before",
    )
    @classmethod
    def empty_string_to_none(cls, value):
        if value == "":
            return None
        return value

    @field_validator(
        "chroma_persist_dir",
        "log_file_path",
        "processed_dataset_path",
        "model_artifact_path",
        "model_metadata_path",
        "retrieval_artifact_path",
        "retrieval_metadata_path",
        mode="before",
    )
    @classmethod
    def resolve_repo_relative_path(cls, value: str | Path | None) -> Path | None:
        if value is None or value == "":
            return None
        path = Path(value)
        if path.is_absolute():
            return path
        return (REPO_ROOT / path).resolve()


@lru_cache
def get_settings() -> Settings:
    return Settings()
