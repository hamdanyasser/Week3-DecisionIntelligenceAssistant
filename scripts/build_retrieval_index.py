from __future__ import annotations

import json
import sys
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[1]
BACKEND_ROOT = REPO_ROOT / "backend"
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))


def main() -> None:
    from app.core.config import Settings
    from app.services.retrieval_service import build_retrieval_index

    settings = Settings()
    metadata = build_retrieval_index(settings)
    print("Retrieval index build complete.")
    print(json.dumps(metadata, indent=2))


if __name__ == "__main__":
    main()
