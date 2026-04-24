import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"
import { formatLatency } from "../../lib/formatters"

// A compact waterfall-ish latency track. Shows the latency relative to a
// reference (default 1000ms); above that the bar caps and shows "+" — we
// don't lie about scale. Used inline next to answer and urgency outputs.

export function LatencyBar({
  value,
  reference = 1000,
  tone = "neutral",
  className,
  label,
}) {
  const reduced = useReducedMotion()
  const safe = typeof value === "number" && value >= 0 ? value : null
  const pct = safe === null ? 0 : Math.min(1, safe / reference) * 100
  const overflowed = safe !== null && safe > reference

  const color =
    tone === "strong"
      ? "var(--signal-strong-ink)"
      : tone === "alert"
        ? "var(--signal-alert-ink)"
        : tone === "weak"
          ? "var(--signal-weak-ink)"
          : "var(--accent-strong)"

  return (
    <div className={cn("grid gap-1.5", className)} aria-label={label ?? "latency"}>
      <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.16em]">
        <span className="opacity-60">{label ?? "Latency"}</span>
        <span className="mono opacity-80">
          {formatLatency(safe)}
          {overflowed ? " +" : ""}
        </span>
      </div>
      <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-current/10">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduced ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
    </div>
  )
}
