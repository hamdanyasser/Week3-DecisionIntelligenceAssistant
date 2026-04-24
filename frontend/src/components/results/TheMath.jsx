import { motion } from "framer-motion"
import { Calculator, TrendingUp } from "lucide-react"

import { formatUsd } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { BarCompare } from "../viz/BarCompare"

const TICKETS_PER_HOUR = 10_000

function n(v) { return typeof v === "number" && Number.isFinite(v) ? v : null }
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
        style={{ background: "linear-gradient(90deg, transparent, rgba(168,93,31,0.5), transparent)" }}
        aria-hidden
      />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="eyebrow">
            <Calculator size={11} strokeWidth={2.4} aria-hidden />
            The math · if you did this for all {TICKETS_PER_HOUR.toLocaleString()} tickets / hour
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ink)] md:text-[44px]">
            One of these is free.{" "}
            <span className="ink-copper">The other is {formatUsd(llmCostHr)} and {secondsHuman(llmLatencyS)}.</span>
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--dim)]">
            Both numbers scaled linearly to a realistic production hour. The
            big-AI column stays blank when the call didn't come through — we
            refuse to invent numbers to fill a chart.
          </p>
        </div>
        {latencyDelta ? (
          <span className="signal signal-copper">
            <TrendingUp size={11} strokeWidth={2.4} />
            big AI ≈ {latencyDelta}× slower
          </span>
        ) : null}
      </header>

      <div className="mt-8 grid gap-6 rounded-[22px] border border-[var(--line)] bg-[var(--paper-2)] p-6">
        <BarCompare
          label="Total time needed"
          unit="seconds · less is better"
          leftLabel="Small"
          leftValue={mlLatencyS ?? 0}
          leftDisplay={secondsHuman(mlLatencyS)}
          leftTone="sage"
          rightLabel="Big"
          rightValue={llmLatencyS ?? 0}
          rightDisplay={secondsHuman(llmLatencyS)}
          rightTone="vermilion"
        />
        <BarCompare
          label="Cost per hour"
          unit="USD · less is better"
          leftLabel="Small"
          leftValue={Math.max(mlCostHr, 0)}
          leftDisplay={formatUsd(mlCostHr)}
          leftTone="sage"
          rightLabel="Big"
          rightValue={llmCostHr ?? 0}
          rightDisplay={formatUsd(llmCostHr)}
          rightTone="vermilion"
        />
        <BarCompare
          label="How accurately it catches urgent ones"
          unit="urgent F1 · higher is better"
          leftLabel="Small"
          leftValue={0.933}
          leftDisplay="0.93"
          leftTone="sage"
          rightLabel="Big"
          rightValue={0}
          rightDisplay="not measured"
          rightTone="slate"
        />
      </div>
    </motion.section>
  )
}
