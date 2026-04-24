"""Pre-commit-style guard that fails if a likely secret is tracked in git.

Run it from the repo root:

    uv run python scripts/check_no_secrets.py

It scans every file tracked by git for obvious API-key prefixes. It is a
belt-and-suspenders safety net, not a replacement for a real secret scanner
like gitleaks or detect-secrets.
"""

from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path


SECRET_PATTERNS: tuple[tuple[str, re.Pattern[str]], ...] = (
    ("OpenAI legacy key", re.compile(r"sk-[A-Za-z0-9]{32,}")),
    ("OpenAI project key", re.compile(r"sk-proj-[A-Za-z0-9_\-]{32,}")),
    ("Anthropic key", re.compile(r"sk-ant-[A-Za-z0-9_\-]{32,}")),
    ("AWS access key id", re.compile(r"AKIA[0-9A-Z]{16}")),
    ("Google service account", re.compile(r'"type":\s*"service_account"')),
)

SKIP_SUFFIXES = {".lock", ".ipynb"}
SKIP_NAMES = {"check_no_secrets.py"}


def _tracked_files() -> list[Path]:
    try:
        out = subprocess.check_output(
            ["git", "ls-files"], text=True, stderr=subprocess.DEVNULL
        )
    except (subprocess.CalledProcessError, FileNotFoundError):
        print("check_no_secrets: not a git repo — skipping")
        return []
    return [Path(line.strip()) for line in out.splitlines() if line.strip()]


def main() -> int:
    hits: list[tuple[str, str, int, str]] = []
    for path in _tracked_files():
        if path.name in SKIP_NAMES or path.suffix in SKIP_SUFFIXES:
            continue
        try:
            text = path.read_text(encoding="utf-8", errors="ignore")
        except (OSError, UnicodeDecodeError):
            continue
        for label, pattern in SECRET_PATTERNS:
            for match in pattern.finditer(text):
                line_no = text.count("\n", 0, match.start()) + 1
                snippet = match.group(0)[:12] + "…"
                hits.append((str(path), label, line_no, snippet))

    if hits:
        print("check_no_secrets: possible secrets found\n")
        for path, label, line_no, snippet in hits:
            print(f"  {path}:{line_no}  [{label}]  {snippet}")
        print(
            "\nRotate the credential immediately, remove it from the file, and rerun."
        )
        return 1

    print("check_no_secrets: clean")
    return 0


if __name__ == "__main__":
    sys.exit(main())
