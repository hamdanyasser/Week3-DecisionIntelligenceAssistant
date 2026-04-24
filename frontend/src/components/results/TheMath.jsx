import { motion } from "framer-motion"
import { Calculator, TrendingUp } from "lucide-react"

import { formatUsd } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { BarCompare } from "../viz/BarCompare"

const TICKETS_PER_HOUR = 10_000

function n(v) {
  return typeof v === "number" && Number.isFinite(v) ? v : null
}
function secondsHuman(s) {
  if (s === null) return "—"
  if (s < 60) return `${s.toFixed(1)} s`
  if (s < 3600) return `${(s / 60).toFixed(1)} min`
  return `${(s / 3600).toFixed(1)} hr`
}

export function TheMath({ mlPriority, llmPriority }) {
  const mlLatency = n(mlPriority?.metrics?.latency_ms)
  const llmLatency = n(llmPriority?.metrics?.latency_ms)
  const mlCost = n(mlPriority?.metrics?.cost_usd) ?? 0
  const llmCost = n(llmPriority?.metrics?.cost_usd)

  const mlLatencyS = mlLatency !== null ? (mlLatency * TICKETS_PER_HOUR) / 1000 : null
  const llmLatencyS = llmLatency !== null ? (llmLatency * TICKETS_PER_HOUR) / 1000 : null
  const mlCostHr = mlCost * TICKETS_PER_HOUR
  const llmCostHr = llmCost !== null ? llmCost * TICKETS_PER_HOUR : null

  const latencyDelta =
    mlLatency !== null && llmLatency !== null && mlLatency > 0
      ? Math.round(llmLatency / mlLatency)
      : null

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel relative overflow-hidden p-6 md:p-8"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(224,164,88,0.55), transparent)",
        }}
        aria-hidden
      />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="eyebrow">
            <Calculator size={11} strokeWidth={2.4} aria-hidden />
            The math · at {TICKETS_PER_HOUR.toLocaleString()} tickets / hour
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--text-hi)] md:text-[44px]">
            One of these is free.{" "}
            <span className="ink-copper">
              The other is {formatUsd(llmCostHr)} and {secondsHuman(llmLatencyS)}.
            </span>
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--text-dim)]">
            Scaled linearly to a production hour. The LLM column is blank when the call
            was unavailable — we don't invent numbers.
          </p>
        </div>
        {latencyDelta ? (
          <span className="signal signal-copper">
            <TrendingUp size={11} strokeWidth={2.4} />
            LLM ≈ {latencyDelta}× slower
          </span>
        ) : null}
      </header>

      <div className="mt-8 grid gap-6 rounded-2xl border border-[var(--line)] bg-[rgba(255,255,255,0.025)] p-6">
        <BarCompare
          label="Total compute time / hour"
          unit="seconds · lower is better"
          leftLabel="ML"
          leftValue={mlLatencyS ?? 0}
          leftDisplay={secondsHuman(mlLatencyS)}
          leftTone="sage"
          rightLabel="LLM"
          rightValue={llmLatencyS ?? 0}
          rightDisplay={secondsHuman(llmLatencyS)}
          rightTone="vermilion"
        />
        <BarCompare
          label="Dollars / hour"
          unit="USD · lower is better"
          leftLabel="ML"
          leftValue={Math.max(mlCostHr, 0)}
          leftDisplay={formatUsd(mlCostHr)}
          leftTone="sage"
          rightLabel="LLM"
          rightValue={llmCostHr ?? 0}
          rightDisplay={formatUsd(llmCostHr)}
          rightTone="vermilion"
        />
        <BarCompare
          label="Offline urgent F1"
          unit="against weak labels · higher is better"
          leftLabel="ML"
          leftValue={0.933}
          leftDisplay="0.933"
          leftTone="sage"
          rightLabel="LLM"
          rightValue={0}
          rightDisplay="unmeasured"
          rightTone="slate"
        />
      </div>
    </motion.section>
  )
}
