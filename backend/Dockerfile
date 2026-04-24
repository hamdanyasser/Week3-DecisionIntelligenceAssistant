FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    PIP_NO_CACHE_DIR=1

WORKDIR /app/backend

RUN pip install --no-cache-dir uv==0.7.3

COPY backend/pyproject.toml backend/uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY backend /app/backend
COPY scripts /app/scripts
COPY data/processed /app/data/processed
COPY artifacts /app/artifacts

ENV CHROMA_PERSIST_DIR=/data/chroma \
    LOG_FILE_PATH=/data/logs/api.log \
    MODEL_ARTIFACT_PATH=/app/artifacts/ml/baseline.joblib \
    MODEL_METADATA_PATH=/app/artifacts/ml/baseline_metadata.json \
    PROCESSED_DATASET_PATH=/app/data/processed/twcs_support_pairs_v1.csv \
    RETRIEVAL_ARTIFACT_PATH=/app/artifacts/retrieval/embedding_pipeline.joblib \
    RETRIEVAL_METADATA_PATH=/app/artifacts/retrieval/index_metadata.json \
    VIRTUAL_ENV=/app/backend/.venv \
    PATH="/app/backend/.venv/bin:$PATH"

RUN mkdir -p /data/chroma /data/logs

EXPOSE 8000

CMD ["sh", "-c", "uv run --no-dev python /app/scripts/ensure_retrieval_ready.py && uv run --no-dev uvicorn app.main:app --host 0.0.0.0 --port 8000"]
