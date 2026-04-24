import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"

// Paired horizontal bar chart. Takes two values, normalizes them against
// the larger of the two, and renders two bars with the same scale. Used
// for the "at 10k tickets/hour" math — latency, cost, F1 — to make the
// tradeoff feel physical instead of typographic.

export function BarCompare({
  label,
  unit,
  leftLabel,
  leftValue,
  leftDisplay,
  rightLabel,
  rightValue,
  rightDisplay,
  tone = "contrast",
  className,
}) {
  const reduced = useReducedMotion()
  const safeLeft = typeof leftValue === "number" && leftValue > 0 ? leftValue : 0
  const safeRight = typeof rightValue === "number" && rightValue > 0 ? rightValue : 0
  const max = Math.max(safeLeft, safeRight, 1e-9)
  const leftPct = (safeLeft / max) * 100
  const rightPct = (safeRight / max) * 100

  const leftColor = tone === "winner-left" ? "var(--signal-strong-ink)" : "var(--text-inverse)"
  const rightColor = tone === "winner-left" ? "var(--signal-alert-ink)" : "var(--accent-strong)"

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex items-baseline justify-between">
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/54">
          {label}
        </p>
        {unit ? <p className="mono text-[11px] text-white/42">{unit}</p> : null}
      </div>

      <div className="grid gap-2.5">
        <Row
          name={leftLabel}
          pct={leftPct}
          color={leftColor}
          display={leftDisplay}
          reduced={reduced}
        />
        <Row
          name={rightLabel}
          pct={rightPct}
          color={rightColor}
          display={rightDisplay}
          reduced={reduced}
        />
      </div>
    </div>
  )
}

function Row({ name, pct, color, display, reduced }) {
  return (
    <div className="grid grid-cols-[90px_1fr_auto] items-center gap-3">
      <p className="font-display text-sm font-semibold text-white/82">{name}</p>
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/6">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduced ? 0 : 0.85, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mono min-w-[72px] text-right text-sm font-semibold text-white/92">
        {display}
      </p>
    </div>
  )
}
