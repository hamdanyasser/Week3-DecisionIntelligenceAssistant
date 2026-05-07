# Decision Intelligence Assistant — The Triage Cockpit

> A support-operations decision cockpit. Paste a ticket, get evidence, two
> possible answers, two urgency calls, the per-hour math, and a defensible
> recommendation — in 90 seconds. Receipts on demand.

---

## The problem

Customer support teams at scale do three things at once and do them badly:

- find similar past cases fast,
- draft a grounded answer,
- decide whether a ticket is urgent enough to escalate.

Doing all three correctly is the difference between a four-minute first
response and a forty-minute one. The interesting question is not *can an
LLM do it* — it can — but *should you pay an LLM to do every one of them*
when a 376 kB local model can handle the easy 96% for free.

This project is a single-page cockpit that answers that question every
time a ticket comes in. It runs both a local ML classifier and a hosted
LLM on the same input, retrieves the most similar past cases, drafts a
grounded answer and an ungrounded one, and shows the cost/latency math at
production volume so the operator can decide which strategy to ship.

---

## What it does

1. **Retrieval.** TF-IDF over 20k paired inbound + first-reply tweets from
   the Kaggle *Customer Support on Twitter* dataset, stored in Chroma
   persistent mode. Retrieved tickets return with a distance score and a
   `low_similarity` flag so weak matches cannot quietly hallucinate.
2. **Generation.** Two drafts for every query — a RAG answer grounded in
   retrieved cases (XML-tag-wrapped to harden against prompt injection from
   historical text) and a non-RAG answer for comparison.
3. **Classification.** A local scikit-learn LogReg urgency classifier
   (TF-IDF + four hand-crafted features) and a hosted LLM zero-shot call on
   the same ticket. Both outputs have confidence scores.
4. **Decision.** All four outputs land in one cockpit view, alongside the
   "at 10,000 tickets per hour" math and a defensible recommendation.
5. **Receipts.** A drawer surfaces the weak labeling rule, the known signal
   leakage, the distance threshold, and the verbatim system prompt.

Every claim in the UI is backed by code. See
[`CLAUDE.md`](CLAUDE.md) for the full architecture, design notes, and
engineering decisions.

---

## Run it in five minutes

```bash
git clone <this-repo>
cd <repo-folder>
cp .env.example .env             # paste your LLM_API_KEY
docker compose up --build
# frontend:  http://localhost:3000
# API:       http://localhost:8000
# API docs:  http://localhost:8000/docs
```

The processed dataset lives at `data/processed/twcs_support_pairs_v1.csv`
and is checked into the repo. The Chroma index rebuilds itself on first
start if the `chroma_data` volume is empty.

The backend runs without an LLM key — the LLM answer and LLM urgency blocks
just render an honest `status="unavailable"` state. Retrieval, the local ML
classifier, and the recommendation engine all keep working.

---

## Stack at a glance

- **Backend** — FastAPI, Pydantic, `uv`, structured JSON logging, one
  orchestration endpoint at `POST /api/v1/assist/query`. Split into
  `routers/`, `schemas/`, `services/`, `utils/`, `core/`.
- **Frontend** — React + Vite + Tailwind. Three runtime deps:
  `framer-motion` (choreography), `lucide-react` (icons), `clsx`
  (conditional classes). Every chart is hand-rolled SVG, no chart library.
- **Retrieval store** — Chroma persistent mode, runs in-process inside the
  backend container.
- **ML baseline** — scikit-learn LogReg, chosen on validation urgent F1
  (0.94 vs. 0.63 for ComplementNB and 0.00 for the Dummy baseline).
- **LLM** — any OpenAI-compatible chat endpoint via `LLM_BASE_URL`. Default
  model `gpt-4.1-mini`. Every response is Pydantic-validated; malformed
  JSON renders an honest `status="malformed"` state.

---

## Dataset

- Kaggle: `thoughtvector/customer-support-on-twitter`
- Processed sample: 100k paired inbound+reply rows under `data/processed/`
- Retrieval corpus: 20k sampled per-company rows (see
  `scripts/build_retrieval_index.py`)
- Weak urgency labels: explicit-urgency wording **or** account-access
  blocker **or** payment/security risk **or** severe travel disruption.
  Rule and its known leakage are documented in both the notebook and the
  receipts drawer in the UI.

---

## Key design choices

- **TF-IDF over sentence-transformers.** Reproducible, explainable, no GPU
  required. The retrieval step has to be defensible line by line — a dense
  embedder is a black box at this scale.
- **Chroma in persistent mode, not a separate service.** Keeps the compose
  file to two services, keeps cold start fast, and keeps the index
  inspectable on disk.
- **Selection metric is urgent F1, not accuracy.** The Dummy baseline gets
  96.3% accuracy on the test set by always predicting "normal." Accuracy is
  a class-imbalance trap; F1 on the rare positive class is the honest
  number.
- **Structured LLM output via Pydantic.** The model is asked to return
  JSON; the JSON is validated against a schema. A malformed response
  renders an honest degraded state instead of garbage.
- **XML-wrapped retrieved cases in the prompt.** Reduces prompt-injection
  risk from user-generated historical text and is the documented best
  practice for both Anthropic and OpenAI.
- **Correlation ID on every request.** Attached to every log line, returned
  on the response, surfaced in error UI for debuggability.
- **Cost is `null` when pricing is unknown, never fabricated.** No
  hallucinated metrics in the UI.
- **Frontend hand-rolls its charts.** Every gauge, bar, and meter is SVG
  the author wrote and can defend line-by-line. No chart library.

---

## Environment variables

See `.env.example` for the complete list with defaults. The keys that
matter most:

| Key | Purpose |
|---|---|
| `LLM_API_KEY` | Hosted LLM access (blank ⇒ LLM blocks render `unavailable`) |
| `LLM_MODEL` | OpenAI-compatible model name |
| `LLM_INPUT_PRICE_PER_1K_TOKENS` / `LLM_OUTPUT_PRICE_PER_1K_TOKENS` | Per-token pricing for cost reporting (blank ⇒ cost is `null`) |
| `RETRIEVAL_MAX_DISTANCE` | L2 distance above which a retrieved ticket is flagged `low_similarity` (default 1.15) |
| `CORS_ORIGINS` | Comma-separated allow-list for the API |

Treat any key in `.env` as a secret. The file is gitignored and a
pure-Python guard (`scripts/check_no_secrets.py`) scans tracked files for
common API-key patterns. Run it manually or wire it into a pre-commit hook.

---

## Tests

```bash
cd backend
uv run pytest
```

The suite covers: health readiness shape, request validation, retrieval-not-
ready error handling, the response contract shape, and the LLM response
validation layer (valid + six malformed-JSON paths).

---

## Honest limitations (on purpose)

- **Weak labels, not ground truth.** Urgency is proxied by a regex rule.
  The LogReg model may partly learn that rule.
- **99.5% test accuracy is misleading by itself.** The Dummy baseline gets
  96.3% by never predicting urgent. The real number is urgent F1 = 0.933.
- **TF-IDF retrieval** is intentionally lightweight and explainable, not
  production-grade recall.
- **No automatic RAG-vs-non-RAG answer-quality metric.** Answers are
  compared visually, not scored against ground truth.
- **No public deployment included by default.** The compose file runs the
  whole stack locally; deploying it is straightforward but not pre-wired.

Every one of these is also called out inside the receipts drawer in the UI.

---

## Repo layout

```
backend/        FastAPI app (routers / schemas / services / utils / core)
frontend/       React SPA (Vite + Tailwind, hand-rolled SVG charts)
scripts/        Data prep, index build, ML training, secret scan
notebooks/      Data preparation + ML baseline comparison
data/           Processed dataset (raw is downloaded on demand)
artifacts/      Trained ML model + retrieval pipeline (gitignored)
docker-compose.yml
CLAUDE.md       Detailed architecture, design notes, engineering decisions
```

---

## License

MIT.
