import { motion } from "framer-motion"
import {
  AlertTriangle,
  BookOpenCheck,
  Brain,
  CircleCheck,
  CircleMinus,
  Link2,
} from "lucide-react"

import { cn } from "../../lib/cn"
import { formatCost, formatLatency } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { Badge } from "../ui/Badge"
import { LatencyBar } from "../viz/LatencyBar"

function toneForStatus(status) {
  if (status === "ok") return "strong"
  if (status === "unavailable") return "weak"
  if (status === "malformed" || status === "error") return "alert"
  return "neutral"
}

function statusSentence(status, detail) {
  if (status === "ok") return null
  if (status === "unavailable")
    return detail ?? "The hosted model is not configured in this environment."
  if (status === "malformed")
    return detail ?? "The model returned a response that did not match our schema."
  if (status === "error")
    return detail ?? "The request to the hosted model failed after retries."
  return detail ?? "This block is not ready."
}

export function AnswerDuel({ ragAnswer, nonRagAnswer }) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel-dark"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow eyebrow-inverse">
            <BookOpenCheck size={12} strokeWidth={2.4} aria-hidden />
            Answer · with vs without retrieved evidence
          </p>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.01em] text-[var(--text-inverse)] md:text-[40px]">
            Same question. Two drafts. One of them saw the history.
          </h2>
        </div>
      </header>

      <div className="mt-7 grid gap-4 lg:grid-cols-2">
        <AnswerCard
          variant="rag"
          title="RAG answer"
          subtitle="Grounded in retrieved cases"
          payload={ragAnswer}
        />
        <AnswerCard
          variant="plain"
          title="Non-RAG answer"
          subtitle="LLM alone, no retrieved context"
          payload={nonRagAnswer}
        />
      </div>
    </motion.section>
  )
}

function AnswerCard({ variant, title, subtitle, payload }) {
  const metrics = payload?.metrics ?? {}
  const status = metrics.status ?? "pending"
  const tone = toneForStatus(status)
  const sentence = statusSentence(status, metrics.error)
  const grounded = Boolean(payload?.grounded)

  const ringStyles =
    variant === "rag"
      ? "border-[rgba(46,123,85,0.36)] bg-[rgba(46,123,85,0.08)]"
      : "border-[var(--line-inverse-strong)] bg-white/4"

  const Icon = variant === "rag" ? Link2 : Brain

  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-4 rounded-[28px] border p-5 backdrop-blur-sm",
        ringStyles
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/14 bg-white/4">
            <Icon size={14} strokeWidth={2.2} aria-hidden />
          </span>
          <div>
            <p className="font-display text-lg font-semibold leading-tight text-[var(--text-inverse)]">
              {title}
            </p>
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-white/50">
              {subtitle}
            </p>
          </div>
        </div>

        <Badge
          tone={tone}
          icon={
            status === "ok"
              ? CircleCheck
              : status === "unavailable"
                ? CircleMinus
                : AlertTriangle
          }
        >
          {status === "ok"
            ? variant === "rag"
              ? grounded
                ? "grounded"
                : "ungrounded"
              : "no evidence"
            : status}
        </Badge>
      </header>

      <div className="relative min-h-[180px] rounded-2xl border border-white/6 bg-white/3 p-4 text-sm leading-7 text-white/88">
        {status === "ok" && payload?.answer ? (
          <p>{payload.answer}</p>
        ) : (
          <p className="italic text-white/58">
            {sentence ?? "Awaiting a model response."}
          </p>
        )}
      </div>

      {payload?.supporting_note ? (
        <p className="text-xs leading-6 text-white/58">{payload.supporting_note}</p>
      ) : null}

      <footer className="mt-auto grid gap-3">
        <LatencyBar
          value={metrics.latency_ms}
          reference={1200}
          tone={variant === "rag" ? "strong" : "alert"}
          label="Wall-clock latency"
        />
        <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.18em] text-white/58">
          <span>Cost / call</span>
          <span className="mono text-sm font-semibold text-white/92">
            {formatCost(metrics.cost_usd)}
          </span>
        </div>
      </footer>
    </article>
  )
}
