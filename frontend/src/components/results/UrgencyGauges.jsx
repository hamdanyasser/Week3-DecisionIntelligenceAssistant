import { motion } from "framer-motion"
import { AlertOctagon, BotMessageSquare, Cpu, Equal, Scale } from "lucide-react"

import { cn } from "../../lib/cn"
import {
  formatCost,
  formatLatency,
} from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { Badge } from "../ui/Badge"
import { Gauge } from "../viz/Gauge"

function labelTone(label) {
  if (label === "urgent") return "alert"
  if (label === "normal") return "strong"
  return "neutral"
}

export function UrgencyGauges({ mlPriority, llmPriority }) {
  const mlLabel = mlPriority?.label ?? "—"
  const llmLabel = llmPriority?.label ?? "—"
  const agree =
    typeof mlLabel === "string" &&
    typeof llmLabel === "string" &&
    mlLabel !== "—" &&
    mlLabel === llmLabel

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="eyebrow">
            <Scale size={12} strokeWidth={2.4} aria-hidden />
            Urgency · local ML vs. hosted LLM
          </p>
          <h2 className="mt-5 font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-[var(--text-primary)] md:text-[40px]">
            {agree
              ? `Both classifiers agree — ${mlLabel.toUpperCase()}.`
              : "The two classifiers do not agree."}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">
            The local LogReg model runs in ~2 ms for $0. The hosted LLM
            takes hundreds of milliseconds and a fraction of a cent. Both
            read the same text. Watch which one you'd actually trust.
          </p>
        </div>

        <Badge
          tone={agree ? "strong" : "alert"}
          icon={agree ? Equal : AlertOctagon}
        >
          {agree ? "Classifiers agree" : "Classifiers disagree"}
        </Badge>
      </header>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <VerdictCard
          title="ML baseline"
          subtitle="logistic_regression · local"
          icon={Cpu}
          label={mlLabel}
          confidence={mlPriority?.confidence}
          rationale={`${mlPriority?.model_name ?? "model"} · TF-IDF + hand-crafted features`}
          metrics={mlPriority?.metrics}
          latencyRef={200}
        />
        <VerdictCard
          title="LLM zero-shot"
          subtitle="hosted chat completion"
          icon={BotMessageSquare}
          label={llmLabel}
          confidence={llmPriority?.confidence}
          rationale={llmPriority?.rationale}
          metrics={llmPriority?.metrics}
          latencyRef={1500}
        />
      </div>
    </motion.section>
  )
}

function VerdictCard({
  title,
  subtitle,
  icon: Icon,
  label,
  confidence,
  rationale,
  metrics,
  latencyRef,
}) {
  const tone = labelTone(label)
  const status = metrics?.status ?? "pending"

  return (
    <article
      className={cn(
        "relative flex flex-col gap-5 rounded-[28px] border border-[var(--line-soft)] bg-white/70 p-6 backdrop-blur-sm",
        "shadow-[0_18px_42px_rgba(18,24,34,0.08)]"
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-soft)] bg-white/70">
            <Icon size={16} strokeWidth={2.2} aria-hidden />
          </span>
          <div>
            <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
              {title}
            </p>
            <p className="mono text-[11px] text-[var(--text-muted)]">{subtitle}</p>
          </div>
        </div>
        <Badge tone={tone}>{status === "ok" ? (label ?? "—") : status}</Badge>
      </header>

      <div className="flex flex-col items-center justify-center rounded-2xl border border-[var(--line-soft)] bg-white/60 py-5 text-[var(--text-primary)]">
        <Gauge
          value={typeof confidence === "number" ? confidence : null}
          label={label?.toUpperCase?.() ?? "—"}
          caption={status === "ok" ? "model self-reported" : status}
          tone={tone === "alert" ? "alert" : "strong"}
        />
      </div>

      {rationale ? (
        <p className="text-sm leading-7 text-[var(--text-secondary)]">
          {rationale}
        </p>
      ) : null}

      <footer className="mt-auto grid grid-cols-2 gap-4 border-t border-[var(--line-soft)] pt-4 text-[var(--text-primary)]">
        <div className="flex flex-col">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Latency
          </p>
          <p className="mono mt-1 text-lg font-semibold">
            {formatLatency(metrics?.latency_ms)}
          </p>
          <div className="mt-2 h-1 rounded-full bg-black/5">
            <div
              className="h-full rounded-full bg-[var(--accent-strong)]"
              style={{
                width: `${Math.min(100, (((metrics?.latency_ms ?? 0) / latencyRef) * 100))}%`,
                transition: "width 800ms cubic-bezier(0.22,1,0.36,1)",
              }}
            />
          </div>
        </div>
        <div className="flex flex-col">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--text-muted)]">
            Cost / call
          </p>
          <p className="mono mt-1 text-lg font-semibold">
            {formatCost(metrics?.cost_usd)}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {metrics?.cost_usd === 0 ? "local inference" : "hosted inference"}
          </p>
        </div>
      </footer>
    </article>
  )
}
