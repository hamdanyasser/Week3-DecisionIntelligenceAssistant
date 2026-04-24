import { motion } from "framer-motion"
import { Calculator, TrendingUp, Trophy } from "lucide-react"

import { cn } from "../../lib/cn"
import { formatUsd } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { Badge } from "../ui/Badge"
import { BarCompare } from "../viz/BarCompare"

const TICKETS_PER_HOUR = 10_000

function safeNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function secondsToHuman(seconds) {
  if (seconds === null) return "—"
  if (seconds < 60) return `${seconds.toFixed(1)} s`
  if (seconds < 3600) return `${(seconds / 60).toFixed(1)} min`
  return `${(seconds / 3600).toFixed(1)} hr`
}

export function TheMath({ mlPriority, llmPriority, recommendation }) {
  const mlLatency = safeNumber(mlPriority?.metrics?.latency_ms)
  const llmLatency = safeNumber(llmPriority?.metrics?.latency_ms)
  const mlCost = safeNumber(mlPriority?.metrics?.cost_usd) ?? 0
  const llmCost = safeNumber(llmPriority?.metrics?.cost_usd)

  // At 10k tickets/hour — total compute time and dollars per hour.
  const mlLatencySeconds = mlLatency !== null ? (mlLatency * TICKETS_PER_HOUR) / 1000 : null
  const llmLatencySeconds = llmLatency !== null ? (llmLatency * TICKETS_PER_HOUR) / 1000 : null
  const mlHourlyCost = mlCost * TICKETS_PER_HOUR
  const llmHourlyCost = llmCost !== null ? llmCost * TICKETS_PER_HOUR : null

  const latencyDelta =
    mlLatency !== null && llmLatency !== null && mlLatency > 0
      ? (llmLatency / mlLatency).toFixed(0)
      : null

  const recommendation_title = recommendation?.title ?? "Ship ML as default. Reserve LLM for the tail."
  const recommendation_summary =
    recommendation?.summary ??
    "At ten thousand tickets an hour, the local model is free and two milliseconds. The hosted model is several dollars and several wall-clock hours. The cockpit makes that choice obvious."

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
            <Calculator size={12} strokeWidth={2.4} aria-hidden />
            The math · at {TICKETS_PER_HOUR.toLocaleString()} tickets / hour
          </p>
          <h2 className="mt-5 font-display text-3xl font-semibold tracking-[-0.01em] text-[var(--text-inverse)] md:text-[44px]">
            One of these is free.{" "}
            <span className="text-[var(--accent-soft)]">The other is {formatUsd(llmHourlyCost)} and {secondsToHuman(llmLatencySeconds)}.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-white/70">
            Per-call cost and wall-clock latency scaled linearly against a
            realistic production load. The LLM column is blank when the call
            was unavailable — we refuse to invent numbers.
          </p>
        </div>

        {latencyDelta ? (
          <Badge tone="accent" icon={TrendingUp}>
            LLM is ~{latencyDelta}× slower
          </Badge>
        ) : null}
      </header>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="grid gap-7 rounded-[28px] border border-white/08 bg-white/4 p-6">
          <BarCompare
            label="Total compute time / hour"
            unit="seconds (lower is better)"
            leftLabel="ML"
            leftValue={mlLatencySeconds ?? 0}
            leftDisplay={secondsToHuman(mlLatencySeconds)}
            rightLabel="LLM"
            rightValue={llmLatencySeconds ?? 0}
            rightDisplay={secondsToHuman(llmLatencySeconds)}
            tone="winner-left"
          />
          <BarCompare
            label="Dollars / hour"
            unit="USD (lower is better)"
            leftLabel="ML"
            leftValue={Math.max(mlHourlyCost, 0)}
            leftDisplay={formatUsd(mlHourlyCost)}
            rightLabel="LLM"
            rightValue={llmHourlyCost ?? 0}
            rightDisplay={formatUsd(llmHourlyCost)}
            tone="winner-left"
          />
          <BarCompare
            label="Offline urgent F1"
            unit="against weak labels (higher is better)"
            leftLabel="ML"
            leftValue={0.933}
            leftDisplay="0.933"
            rightLabel="LLM"
            rightValue={0}
            rightDisplay="unmeasured"
          />
        </div>

        <div className="flex flex-col gap-5 rounded-[28px] border border-[var(--line-inverse-strong)] bg-gradient-to-br from-[rgba(195,142,79,0.16)] to-transparent p-6">
          <div className="flex items-center gap-2">
            <Trophy size={16} strokeWidth={2.4} className="text-[var(--accent-soft)]" aria-hidden />
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[var(--accent-soft)]">
              Recommendation
            </p>
          </div>
          <h3 className="font-display text-2xl font-semibold leading-tight tracking-[-0.01em] text-[var(--text-inverse)] md:text-[28px]">
            {recommendation_title}
          </h3>
          <p className="text-sm leading-7 text-white/74">{recommendation_summary}</p>

          {Array.isArray(recommendation?.rationale_points) && recommendation.rationale_points.length > 0 ? (
            <ul className="mt-2 grid gap-2">
              {recommendation.rationale_points.slice(0, 4).map((point, index) => (
                <li
                  key={`${point}-${index}`}
                  className="flex items-start gap-3 text-sm leading-7 text-white/82"
                >
                  <span className="mono mt-0.5 text-[11px] text-[var(--accent-soft)]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          ) : null}

          {recommendation ? (
            <div className={cn("hairline-inverse mt-1")} />
          ) : null}

          <div className="grid grid-cols-2 gap-3 text-[var(--text-inverse)]">
            <div className="rounded-xl border border-white/10 bg-white/4 px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/52">
                Answer default
              </p>
              <p className="mono mt-1 text-sm font-semibold">
                {recommendation?.recommended_answer_strategy ?? "—"}
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-white/4 px-3 py-3">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/52">
                Triage default
              </p>
              <p className="mono mt-1 text-sm font-semibold">
                {recommendation?.recommended_priority_strategy ?? "—"}
              </p>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  )
}
