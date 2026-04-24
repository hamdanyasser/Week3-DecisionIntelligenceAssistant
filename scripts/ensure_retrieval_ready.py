from __future__ import annotations

import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
BACKEND_ROOT = REPO_ROOT / "backend"
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))


def main() -> None:
    from app.core.config import Settings
    from app.services.retrieval_service import RetrievalIndexNotReadyError, build_retrieval_index

    settings = Settings()
    should_build = not (
      settings.retrieval_artifact_path.exists()
      and settings.retrieval_metadata_path.exists()
      and settings.chroma_persist_dir.exists()
    )

    if should_build:
        build_retrieval_index(settings)
        return

    try:
        metadata_text = settings.retrieval_metadata_path.read_text(encoding="utf-8")
        if not metadata_text.strip():
            raise RetrievalIndexNotReadyError("Retrieval metadata file is empty.")
    except (OSError, RetrievalIndexNotReadyError):
        build_retrieval_index(settings)


if __name__ == "__main__":
    main()
