import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"

// Radial gauge rendered as an SVG arc. Stroke sweeps in from 0 to value
// across ~950ms. Hand-rolled, 80 lines, no chart library.

const SIZE = 180
const STROKE = 13
const RADIUS = 72
const CX = SIZE / 2
const CY = SIZE / 2 + 10

const START_ANGLE = Math.PI
const END_ANGLE = 2 * Math.PI
const ARC_LENGTH = RADIUS * (END_ANGLE - START_ANGLE)

function polar(a) {
  return { x: CX + RADIUS * Math.cos(a), y: CY + RADIUS * Math.sin(a) }
}
const START = polar(START_ANGLE)
const END = polar(END_ANGLE)
const ARC_PATH = `M ${START.x} ${START.y} A ${RADIUS} ${RADIUS} 0 0 1 ${END.x} ${END.y}`

// Tone palette tuned for a paper/light canvas — deeper, fully saturated,
// because light backgrounds don't forgive watered-down color.
const TONE = {
  sage:      { from: "#0F2A1E", to: "#1F4332" },   // forest
  vermilion: { from: "#7A0F0F", to: "#9F1D1D" },   // red
  cyan:      { from: "#074953", to: "#0F6773" },   // teal
  copper:    { from: "#7B4214", to: "#A85D1F" },   // copper
  slate:     { from: "#4B5563", to: "#6B7280" },   // slate
}

export function Gauge({ value, label, tone = "sage", caption, className, variantId = "g" }) {
  const reduced = useReducedMotion()
  const clamped = typeof value === "number" ? Math.max(0, Math.min(1, value)) : null
  const filled = clamped === null ? 0 : clamped * ARC_LENGTH
  const t = TONE[tone] ?? TONE.sage
  const gradId = `gauge-${variantId}-${tone}`

  const centerText = clamped === null ? "—" : `${Math.round(clamped * 100)}`
  const unitText = clamped === null ? "UNAVAILABLE" : "% CONFIDENT"

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg width={SIZE} height={SIZE * 0.66} viewBox={`0 0 ${SIZE} ${SIZE * 0.66}`} role="img" aria-label={`${label} ${centerText}%`}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={t.from} />
            <stop offset="100%" stopColor={t.to} />
          </linearGradient>
        </defs>

        {/* Track */}
        <path
          d={ARC_PATH}
          fill="none"
          stroke="rgba(12,12,12,0.08)"
          strokeWidth={STROKE}
          strokeLinecap="round"
        />

        {clamped !== null ? (
          <motion.path
            d={ARC_PATH}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={ARC_LENGTH}
            initial={{ strokeDashoffset: ARC_LENGTH }}
            animate={{ strokeDashoffset: ARC_LENGTH - filled }}
            transition={{ duration: reduced ? 0 : 0.95, ease: [0.22, 1, 0.36, 1] }}
          />
        ) : null}

        <text
          x={CX} y={CY - 4}
          textAnchor="middle"
          className="font-display"
          style={{
            fontSize: 38,
            fontWeight: 600,
            fill: clamped === null ? "#9CA3AF" : "#0C0C0C",
            letterSpacing: "-0.02em",
          }}
        >
          {centerText}
        </text>
        <text
          x={CX} y={CY + 14}
          textAnchor="middle"
          className="mono"
          style={{ fontSize: 9, fill: "#6B7280", letterSpacing: "0.22em" }}
        >
          {unitText}
        </text>
      </svg>

      <div className="text-center">
        <p className="font-display text-[17px] font-semibold leading-tight text-[var(--ink)]">{label}</p>
        {caption ? <p className="mono mt-1 text-[10px] uppercase tracking-[0.24em] text-[var(--mute)]">{caption}</p> : null}
      </div>
    </div>
  )
}
