from __future__ import annotations

import csv
import json
import os
import random
import re
import shutil
import subprocess
from collections import Counter
from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path

DATASET_SLUG = "thoughtvector/customer-support-on-twitter"
RAW_DATASET_PATH = Path("data/raw/twcs.csv")
PROCESSED_DATASET_PATH = Path("data/processed/twcs_support_pairs_v1.csv")
METADATA_PATH = Path("data/processed/twcs_support_pairs_v1_metadata.json")
TOP_HANDLE_LIMIT = 10
MAX_PAIRS_PER_HANDLE = 10000
RANDOM_SEED = 42
TWITTER_TIME_FORMAT = "%a %b %d %H:%M:%S %z %Y"

# The rule is intentionally conservative and operationally explainable.
URGENCY_RULES: list[tuple[str, re.Pattern[str]]] = [
    (
        "explicit_urgency",
        re.compile(
            r"\b(urgent|asap|immediately|right now|emergency|help now|still no response)\b"
        ),
    ),
    (
        "service_blocker",
        re.compile(
            r"\b("
            r"account locked|locked out|can't log in|cannot log in|cant log in|"
            r"can't sign in|cannot sign in|cant sign in|"
            r"can't access|cannot access|cant access|"
            r"not working|stopped working|service is down|site is down|app is down|"
            r"outage|error code|no service"
            r")\b"
        ),
    ),
    (
        "payment_or_security_risk",
        re.compile(
            r"\b("
            r"unauthorized|fraud|hacked|hack|compromised|stolen|"
            r"charged twice|double charged|wrong charge"
            r")\b"
        ),
    ),
    (
        "travel_disruption",
        re.compile(
            r"\b("
            r"missed my flight|flight cancelled|flight canceled|flight delayed|"
            r"train cancelled|train canceled|train delayed|stranded"
            r")\b"
        ),
    ),
]


@dataclass
class ReplyCandidate:
    tweet_id: str
    company_handle: str
    created_at_iso: str
    created_at_dt: datetime
    raw_text: str
    clean_text: str


def normalize_whitespace(text: str) -> str:
    return re.sub(r"\s+", " ", text or "").strip()


def clean_text(text: str) -> str:
    normalized = normalize_whitespace(text).lower()
    without_mentions = re.sub(r"@\w+", " ", normalized)
    return normalize_whitespace(without_mentions)


def parse_timestamp(raw_value: str) -> tuple[str, datetime]:
    parsed = datetime.strptime(raw_value, TWITTER_TIME_FORMAT).astimezone(timezone.utc)
    return parsed.isoformat(), parsed


def weak_label(cleaned_inbound_text: str) -> tuple[str, str]:
    for signal, pattern in URGENCY_RULES:
        if pattern.search(cleaned_inbound_text):
            return "urgent", signal
    return "normal", "none"


def ensure_raw_dataset() -> Path:
    if RAW_DATASET_PATH.exists():
        return RAW_DATASET_PATH

    kaggle_username = os.getenv("KAGGLE_USERNAME")
    kaggle_key = os.getenv("KAGGLE_KEY")
    if kaggle_username and kaggle_key:
        RAW_DATASET_PATH.parent.mkdir(parents=True, exist_ok=True)
        subprocess.run(
            [
                "kaggle",
                "datasets",
                "download",
                "-d",
                DATASET_SLUG,
                "-p",
                str(RAW_DATASET_PATH.parent),
                "--unzip",
            ],
            check=True,
        )

        candidates = list(RAW_DATASET_PATH.parent.rglob("twcs.csv"))
        if not candidates:
            raise FileNotFoundError(
                "Kaggle download completed, but twcs.csv was not found under data/raw/."
            )

        source_path = candidates[0]
        if source_path.resolve() != RAW_DATASET_PATH.resolve():
            shutil.copy2(source_path, RAW_DATASET_PATH)
        return RAW_DATASET_PATH

    raise FileNotFoundError(
        "twcs.csv not found. Set KAGGLE_USERNAME/KAGGLE_KEY or place the official "
        "twcs.csv under data/raw/."
    )


def build_best_reply_map(raw_dataset_path: Path) -> tuple[dict[str, ReplyCandidate], dict[str, int]]:
    best_reply_by_parent: dict[str, ReplyCandidate] = {}
    stats = {
        "rows_scanned": 0,
        "reply_candidates_considered": 0,
        "reply_rows_skipped_missing_parent": 0,
        "reply_rows_skipped_missing_text": 0,
        "reply_rows_skipped_bad_timestamp": 0,
    }

    with raw_dataset_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            stats["rows_scanned"] += 1

            if row["inbound"] != "False":
                continue

            parent_id = normalize_whitespace(row["in_response_to_tweet_id"])
            if not parent_id:
                stats["reply_rows_skipped_missing_parent"] += 1
                continue

            raw_text = normalize_whitespace(row["text"])
            if not raw_text:
                stats["reply_rows_skipped_missing_text"] += 1
                continue

            try:
                created_at_iso, created_at_dt = parse_timestamp(row["created_at"])
            except ValueError:
                stats["reply_rows_skipped_bad_timestamp"] += 1
                continue

            stats["reply_candidates_considered"] += 1
            candidate = ReplyCandidate(
                tweet_id=row["tweet_id"],
                company_handle=row["author_id"],
                created_at_iso=created_at_iso,
                created_at_dt=created_at_dt,
                raw_text=raw_text,
                clean_text=clean_text(raw_text),
            )

            existing = best_reply_by_parent.get(parent_id)
            if existing is None:
                best_reply_by_parent[parent_id] = candidate
                continue

            if candidate.created_at_dt < existing.created_at_dt:
                best_reply_by_parent[parent_id] = candidate
                continue

            if (
                candidate.created_at_dt == existing.created_at_dt
                and int(candidate.tweet_id) < int(existing.tweet_id)
            ):
                best_reply_by_parent[parent_id] = candidate

    return best_reply_by_parent, stats


def count_pairs_by_company(
    raw_dataset_path: Path, best_reply_by_parent: dict[str, ReplyCandidate]
) -> tuple[Counter[str], dict[str, int]]:
    company_pair_counts: Counter[str] = Counter()
    stats = {
        "inbound_rows_scanned": 0,
        "inbound_rows_with_direct_reply": 0,
        "inbound_rows_skipped_missing_text": 0,
        "inbound_rows_skipped_bad_timestamp": 0,
        "pairs_skipped_negative_response_time": 0,
    }

    with raw_dataset_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            if row["inbound"] != "True":
                continue

            stats["inbound_rows_scanned"] += 1
            reply = best_reply_by_parent.get(row["tweet_id"])
            if reply is None:
                continue

            raw_text = normalize_whitespace(row["text"])
            if not raw_text:
                stats["inbound_rows_skipped_missing_text"] += 1
                continue

            try:
                _, inbound_created_at = parse_timestamp(row["created_at"])
            except ValueError:
                stats["inbound_rows_skipped_bad_timestamp"] += 1
                continue

            response_minutes = (
                reply.created_at_dt - inbound_created_at
            ).total_seconds() / 60.0
            if response_minutes < 0:
                stats["pairs_skipped_negative_response_time"] += 1
                continue

            stats["inbound_rows_with_direct_reply"] += 1
            company_pair_counts[reply.company_handle] += 1

    return company_pair_counts, stats


def build_final_records(
    raw_dataset_path: Path,
    best_reply_by_parent: dict[str, ReplyCandidate],
    selected_handles: list[str],
) -> list[dict[str, object]]:
    records_by_handle: dict[str, list[dict[str, object]]] = {
        handle: [] for handle in selected_handles
    }

    with raw_dataset_path.open("r", encoding="utf-8", newline="") as handle:
        reader = csv.DictReader(handle)
        for row in reader:
            if row["inbound"] != "True":
                continue

            reply = best_reply_by_parent.get(row["tweet_id"])
            if reply is None or reply.company_handle not in records_by_handle:
                continue

            inbound_raw_text = normalize_whitespace(row["text"])
            if not inbound_raw_text:
                continue

            try:
                inbound_created_at_iso, inbound_created_at_dt = parse_timestamp(
                    row["created_at"]
                )
            except ValueError:
                continue

            response_time_minutes = (
                reply.created_at_dt - inbound_created_at_dt
            ).total_seconds() / 60.0
            if response_time_minutes < 0:
                continue

            inbound_clean_text = clean_text(inbound_raw_text)
            weak_priority_label, weak_priority_signal = weak_label(inbound_clean_text)

            records_by_handle[reply.company_handle].append(
                {
                    "ticket_id": row["tweet_id"],
                    "company_handle": reply.company_handle,
                    "customer_author_id": row["author_id"],
                    "inbound_created_at": inbound_created_at_iso,
                    "first_reply_tweet_id": reply.tweet_id,
                    "first_reply_created_at": reply.created_at_iso,
                    "response_time_minutes": round(response_time_minutes, 3),
                    "inbound_text_raw": inbound_raw_text,
                    "inbound_text_clean": inbound_clean_text,
                    "first_reply_text_raw": reply.raw_text,
                    "first_reply_text_clean": reply.clean_text,
                    "weak_priority_label": weak_priority_label,
                    "weak_priority_signal": weak_priority_signal,
                }
            )

    sampler = random.Random(RANDOM_SEED)
    sampled_records: list[dict[str, object]] = []
    for company_handle in selected_handles:
        company_records = records_by_handle[company_handle]
        if len(company_records) > MAX_PAIRS_PER_HANDLE:
            company_records = sampler.sample(company_records, MAX_PAIRS_PER_HANDLE)
        sampled_records.extend(company_records)

    sampled_records.sort(
        key=lambda record: (
            record["company_handle"],
            record["inbound_created_at"],
            record["ticket_id"],
        )
    )
    return sampled_records


def write_csv(records: list[dict[str, object]], output_path: Path) -> None:
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fieldnames = [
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

    with output_path.open("w", encoding="utf-8", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fieldnames)
        writer.writeheader()
        writer.writerows(records)


def write_metadata(
    metadata_path: Path,
    source_path: Path,
    reply_map_stats: dict[str, int],
    pair_count_stats: dict[str, int],
    selected_handles: list[str],
    company_pair_counts: Counter[str],
    final_records: list[dict[str, object]],
) -> None:
    label_distribution = Counter(record["weak_priority_label"] for record in final_records)
    signal_distribution = Counter(record["weak_priority_signal"] for record in final_records)

    metadata = {
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "source_dataset_slug": DATASET_SLUG,
        "source_file": str(source_path),
        "top_handle_limit": TOP_HANDLE_LIMIT,
        "max_pairs_per_handle": MAX_PAIRS_PER_HANDLE,
        "random_seed": RANDOM_SEED,
        "selected_company_handles": selected_handles,
        "selected_company_pair_counts_before_sampling": {
            handle: company_pair_counts[handle] for handle in selected_handles
        },
        "final_row_count": len(final_records),
        "label_distribution": dict(label_distribution),
        "signal_distribution": dict(signal_distribution),
        "reply_map_stats": reply_map_stats,
        "pair_count_stats": pair_count_stats,
        "weak_label_rule": {
            "urgent": [
                {
                    "signal": signal,
                    "pattern": pattern.pattern,
                }
                for signal, pattern in URGENCY_RULES
            ],
            "normal": "Any inbound tweet that does not match one of the urgent patterns.",
        },
    }

    metadata_path.parent.mkdir(parents=True, exist_ok=True)
    metadata_path.write_text(json.dumps(metadata, indent=2), encoding="utf-8")


def main() -> None:
    raw_dataset_path = ensure_raw_dataset()
    best_reply_by_parent, reply_map_stats = build_best_reply_map(raw_dataset_path)
    company_pair_counts, pair_count_stats = count_pairs_by_company(
        raw_dataset_path, best_reply_by_parent
    )

    selected_handles = [
        handle for handle, _count in company_pair_counts.most_common(TOP_HANDLE_LIMIT)
    ]
    final_records = build_final_records(
        raw_dataset_path, best_reply_by_parent, selected_handles
    )

    write_csv(final_records, PROCESSED_DATASET_PATH)
    write_metadata(
        METADATA_PATH,
        raw_dataset_path,
        reply_map_stats,
        pair_count_stats,
        selected_handles,
        company_pair_counts,
        final_records,
    )

    print(f"Saved {len(final_records)} rows to {PROCESSED_DATASET_PATH}")
    print(f"Saved metadata to {METADATA_PATH}")


if __name__ == "__main__":
    main()
