import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"

// A hand-rolled SVG arc gauge. The arc is drawn as a single path using two
// half-circles joined by straight edges (a 180° sweep). We animate the
// stroke-dashoffset from "full hidden" to "value-proportional" so the dial
// sweeps in over ~900ms. Every path is explainable line-by-line.

const SIZE = 172
const STROKE_WIDTH = 12
const RADIUS = 72
const CX = SIZE / 2
const CY = SIZE / 2 + 12

// Arc from 180° (left) to 360° (right) — a half circle on top.
const START_ANGLE = Math.PI
const END_ANGLE = 2 * Math.PI
const ARC_LENGTH = RADIUS * (END_ANGLE - START_ANGLE) // = π * r

function polar(angle) {
  return {
    x: CX + RADIUS * Math.cos(angle),
    y: CY + RADIUS * Math.sin(angle),
  }
}

const START = polar(START_ANGLE)
const END = polar(END_ANGLE)
const ARC_PATH = `M ${START.x} ${START.y} A ${RADIUS} ${RADIUS} 0 0 1 ${END.x} ${END.y}`

export function Gauge({
  value,
  label,
  caption,
  tone = "strong",
  className,
  size = "md",
}) {
  const reduced = useReducedMotion()
  const clamped = typeof value === "number" ? Math.max(0, Math.min(1, value)) : null
  const filled = clamped === null ? 0 : clamped * ARC_LENGTH
  const strokeColor =
    tone === "alert"
      ? "var(--signal-alert-ink)"
      : tone === "weak"
        ? "var(--signal-weak-ink)"
        : tone === "cool"
          ? "var(--signal-cool-ink)"
          : "var(--signal-strong-ink)"

  const dims = size === "sm" ? 148 : SIZE

  return (
    <div className={cn("flex flex-col items-center", className)} aria-live="polite">
      <svg width={dims} height={dims * 0.64} viewBox={`0 0 ${SIZE} ${SIZE * 0.64}`} role="img" aria-label={`${label} ${clamped === null ? "unavailable" : `${(clamped * 100).toFixed(0)} percent`}`}>
        <defs>
          <linearGradient id={`gauge-${tone}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={strokeColor} stopOpacity="0.45" />
            <stop offset="1" stopColor={strokeColor} stopOpacity="1" />
          </linearGradient>
        </defs>

        {/* Track */}
        <path
          d={ARC_PATH}
          fill="none"
          stroke="currentColor"
          strokeOpacity="0.12"
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
        />

        {/* Value arc */}
        <motion.path
          d={ARC_PATH}
          fill="none"
          stroke={`url(#gauge-${tone})`}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap="round"
          strokeDasharray={ARC_LENGTH}
          initial={{ strokeDashoffset: ARC_LENGTH }}
          animate={{ strokeDashoffset: ARC_LENGTH - filled }}
          transition={{ duration: reduced ? 0 : 0.9, ease: [0.22, 1, 0.36, 1] }}
        />

        {/* Center number */}
        <text
          x={CX}
          y={CY - 6}
          textAnchor="middle"
          className="font-display"
          style={{ fontSize: 34, fontWeight: 600, fill: "currentColor", letterSpacing: "-0.02em" }}
        >
          {clamped === null ? "—" : `${Math.round(clamped * 100)}`}
        </text>
        <text
          x={CX}
          y={CY + 14}
          textAnchor="middle"
          className="mono"
          style={{ fontSize: 10, fill: "currentColor", opacity: 0.55, letterSpacing: "0.1em" }}
        >
          {clamped === null ? "UNAVAILABLE" : "CONFIDENCE"}
        </text>
      </svg>

      <div className="mt-1 text-center">
        <p className="font-display text-lg font-semibold leading-tight">{label}</p>
        {caption ? <p className="mono mt-1 text-[11px] opacity-60">{caption}</p> : null}
      </div>
    </div>
  )
}
