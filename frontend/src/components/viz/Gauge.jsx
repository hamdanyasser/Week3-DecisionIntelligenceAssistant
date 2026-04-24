import { motion, useReducedMotion } from "framer-motion"

import { cn } from "../../lib/cn"

// Radial gauge rendered as an SVG arc. Stroke sweeps in from 0 to value
// across ~950ms. No chart library — 60 lines of explainable SVG.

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

const TONE = {
  sage: { from: "#3f7b5c", to: "#6faf8a", glow: "rgba(111,175,138,0.35)" },
  vermilion: { from: "#9a2c21", to: "#d84a3a", glow: "rgba(216,74,58,0.38)" },
  cyan: { from: "#3e8fa2", to: "#78c7d6", glow: "rgba(120,199,214,0.35)" },
  copper: { from: "#7a4b2b", to: "#e0a458", glow: "rgba(224,164,88,0.35)" },
  slate: { from: "#55606c", to: "#7b8794", glow: "rgba(123,135,148,0.3)" },
}

export function Gauge({ value, label, tone = "sage", caption, className, variantId = "g" }) {
  const reduced = useReducedMotion()
  const clamped = typeof value === "number" ? Math.max(0, Math.min(1, value)) : null
  const filled = clamped === null ? 0 : clamped * ARC_LENGTH
  const t = TONE[tone] ?? TONE.sage
  const gradId = `gauge-${variantId}-${tone}`

  const centerText = clamped === null ? "—" : `${Math.round(clamped * 100)}`
  const unitText = clamped === null ? "UNAVAILABLE" : "% CONFIDENCE"

  return (
    <div className={cn("flex flex-col items-center", className)}>
      <svg width={SIZE} height={SIZE * 0.66} viewBox={`0 0 ${SIZE} ${SIZE * 0.66}`} role="img" aria-label={`${label} ${centerText}%`}>
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={t.from} />
            <stop offset="100%" stopColor={t.to} />
          </linearGradient>
          <filter id={`${gradId}-glow`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" />
          </filter>
        </defs>

        <path
          d={ARC_PATH}
          fill="none"
          stroke="rgba(255,255,255,0.08)"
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
            style={{ filter: `drop-shadow(0 0 6px ${t.glow})` }}
          />
        ) : null}

        <text
          x={CX}
          y={CY - 4}
          textAnchor="middle"
          className="font-display"
          style={{
            fontSize: 38,
            fontWeight: 600,
            fill: clamped === null ? "#7b8794" : "#f8f4ed",
            letterSpacing: "-0.02em",
          }}
        >
          {centerText}
        </text>
        <text
          x={CX}
          y={CY + 14}
          textAnchor="middle"
          className="mono"
          style={{
            fontSize: 9,
            fill: "#7b8794",
            letterSpacing: "0.22em",
          }}
        >
          {unitText}
        </text>
      </svg>

      <div className="mt-0 text-center">
        <p className="font-display text-[17px] font-semibold leading-tight text-[var(--text-hi)]">{label}</p>
        {caption ? <p className="mono mt-1 text-[10px] uppercase tracking-[0.24em] text-[var(--text-mute)]">{caption}</p> : null}
      </div>
    </div>
  )
}
