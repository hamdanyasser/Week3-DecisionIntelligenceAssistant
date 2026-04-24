# Decision Intelligence Assistant — The Triage Cockpit

> A support-operations decision cockpit. Paste a ticket, get evidence, two
> possible answers, two urgency calls, the per-hour math, and a defensible
> recommendation — in 90 seconds. Receipts on demand.

Full architecture, design direction, engineering decisions, review defenses,
and every honest limitation live in **[CLAUDE.md](CLAUDE.md)** at the repo
root. Start there if you are a reviewer.

---

## Rotate the exposed key first

A previous copy of this repo wrote an OpenAI API key into the on-disk `.env`.
The file was never committed to git (`.gitignore` covers it and
`git log -- .env` is empty) but the key must still be treated as
compromised. Before anything else:

1. Revoke the key at <https://platform.openai.com/api-keys>.
2. Issue a new one.
3. Paste it into `.env` at `LLM_API_KEY=`.
4. Run `python scripts/check_no_secrets.py` — it should print
   `check_no_secrets: clean`.

The backend still runs without a key; the LLM answer and LLM urgency blocks
just render an honest `status="unavailable"` state.

---

## Run it in five minutes

```bash
git clone <this-repo>
cd Week3-DecisionIntelligenceAssistant
cp .env.example .env             # paste a fresh LLM_API_KEY
docker compose up --build
# frontend:  http://localhost:3000
# API:       http://localhost:8000
# API docs:  http://localhost:8000/docs
```

The processed dataset lives at `data/processed/twcs_support_pairs_v1.csv`
and is checked into the repo. The Chroma index rebuilds itself on first
start if the `chroma_data` volume is empty.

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

Every claim in the UI is backed by code. See **[CLAUDE.md](CLAUDE.md)** for
the detail.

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
  ReceiptsDrawer in the UI.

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

---

## Tests

```bash
cd backend
uv run pytest
```

The suite covers: health readiness shape, request validation, retrieval-not-
ready error handling, the response contract shape, and the new LLM response
validation layer (valid + six malformed-JSON paths).

---

## Honest limitations (on purpose)

- **Weak labels, not ground truth.** Urgency is proxied by a regex rule.
  The LogReg model may partly learn that rule.
- **99.5% test accuracy is misleading by itself.** The Dummy baseline gets
  96.3% by never predicting urgent. The real number is urgent F1 = 0.933.
- **TF-IDF retrieval** is intentionally lightweight and explainable, not
  production-grade recall.
- **No public deployment included.** `CLAUDE.md` lists deploy instructions
  for Fly.io + Render as future work.
- **No automatic RAG-vs-non-RAG answer-quality metric.** Answers are
  compared visually, not scored against ground truth.

Every one of these is called out inside the ReceiptsDrawer in the UI so a
reviewer cannot miss them.

---

## Key references

- [`CLAUDE.md`](CLAUDE.md) — single source of truth (product vision,
  architecture, every reviewer defense, demo script).
- `code_review_guidelines_2.pdf` — reviewer expectations.
- `AIE_Bootcamp_Coding_Guidelines_3.pdf` — naming, formatting, security,
  logging standards.
- `Decision-Intelligence-Assistant (1).pdf` — the project brief itself.
