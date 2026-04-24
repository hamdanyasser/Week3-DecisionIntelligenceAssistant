from __future__ import annotations

import re


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def clean_support_text(text: str) -> str:
    normalized = normalize_whitespace(text).lower()
    without_mentions = re.sub(r"@\w+", " ", normalized)
    return normalize_whitespace(without_mentions)
