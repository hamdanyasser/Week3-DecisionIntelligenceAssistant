import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"

/*
 * Paired horizontal bar chart. Normalises against the larger value and
 * animates both bars in over ~900ms. Light-theme tuned.
 */

export function BarCompare({
  label,
  unit,
  leftLabel,
  leftValue,
  leftDisplay,
  leftTone = "sage",
  rightLabel,
  rightValue,
  rightDisplay,
  rightTone = "vermilion",
  className,
}) {
  const reduced = useReducedMotion()
  const lv = typeof leftValue === "number" && leftValue > 0 ? leftValue : 0
  const rv = typeof rightValue === "number" && rightValue > 0 ? rightValue : 0
  const max = Math.max(lv, rv, 1e-9)
  const lp = (lv / max) * 100
  const rp = (rv / max) * 100

  return (
    <div className={cn("grid gap-3", className)}>
      <div className="flex items-baseline justify-between">
        <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--dim)]">{label}</p>
        {unit ? (
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-[var(--mute)]">{unit}</p>
        ) : null}
      </div>
      <div className="grid gap-2.5">
        <Row name={leftLabel} pct={lp} tone={leftTone} display={leftDisplay} reduced={reduced} />
        <Row name={rightLabel} pct={rp} tone={rightTone} display={rightDisplay} reduced={reduced} />
      </div>
    </div>
  )
}

function Row({ name, pct, tone, display, reduced }) {
  const gradient =
    tone === "vermilion"
      ? "linear-gradient(90deg, var(--red-deep), var(--red))"
      : tone === "copper"
        ? "linear-gradient(90deg, var(--copper-deep), var(--copper))"
        : tone === "cyan"
          ? "linear-gradient(90deg, var(--teal-deep), var(--teal))"
          : tone === "slate"
            ? "linear-gradient(90deg, #4B5563, #6B7280)"
            : "linear-gradient(90deg, var(--forest-deep), var(--forest))"

  return (
    <div className="grid grid-cols-[84px_1fr_auto] items-center gap-3">
      <p className="font-display text-[13px] font-semibold text-[var(--ink)]">{name}</p>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--paper-3)]">
        <motion.div
          className="h-full rounded-full"
          style={{ background: gradient }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: reduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      </div>
      <p className="mono min-w-[76px] text-right text-[13px] font-semibold text-[var(--ink)]">{display}</p>
    </div>
  )
}
