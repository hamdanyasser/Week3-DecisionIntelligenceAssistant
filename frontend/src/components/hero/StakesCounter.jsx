import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

/*
 * Three animated stats. Numbers ease from 0 to target with requestAnimationFrame
 * so there is no counter library. Each stat carries its own signal color so
 * the severity of the problem is felt, not described.
 */

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5)
}

function useAnimatedNumber(target, durationMs = 1500) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? target : 0)
  const startRef = useRef(null)

  useEffect(() => {
    if (reduced) {
      setValue(target)
      return undefined
    }
    let raf
    const tick = (t) => {
      if (startRef.current === null) startRef.current = t
      const elapsed = t - startRef.current
      const p = Math.min(1, elapsed / durationMs)
      setValue(Math.round(target * easeOutQuint(p)))
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, durationMs, reduced])

  return value
}

export function StakesCounter() {
  const hourly = useAnimatedNumber(10_000, 1400)
  const urgent = useAnimatedNumber(400, 1700)
  const budget = useAnimatedNumber(10, 1900)

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      className="grid gap-3 md:grid-cols-3"
    >
      <Stat
        big={hourly.toLocaleString()}
        unit="/ hour"
        label="Support tickets land"
        color="cyan"
      />
      <Stat
        big={urgent.toLocaleString()}
        unit="of them (4%)"
        label="Will burn NPS if missed"
        color="vermilion"
      />
      <Stat
        big={`$${budget}`}
        unit="at $0.001 × 10k"
        label="Hourly LLM cost if you run it on every ticket"
        color="copper"
      />
    </motion.div>
  )
}

function Stat({ big, unit, label, color }) {
  const tone =
    color === "vermilion"
      ? {
          border: "border-[var(--line-vermilion)]",
          bg: "bg-[rgba(216,74,58,0.08)]",
          text: "text-[#f4aaa2]",
          accent: "text-[var(--vermilion)]",
        }
      : color === "copper"
        ? {
            border: "border-[var(--line-copper)]",
            bg: "bg-[rgba(224,164,88,0.06)]",
            text: "text-[var(--amber-soft)]",
            accent: "text-[var(--amber)]",
          }
        : {
            border: "border-[var(--line-cyan)]",
            bg: "bg-[rgba(120,199,214,0.06)]",
            text: "text-[var(--cyan)]",
            accent: "text-[var(--cyan)]",
          }

  return (
    <div className={`relative rounded-2xl border px-5 py-4 backdrop-blur-sm ${tone.border} ${tone.bg}`}>
      <div className="flex items-baseline gap-2">
        <p className={`font-display text-5xl font-semibold leading-none tracking-[-0.03em] md:text-[56px] ${tone.text}`}>
          {big}
        </p>
        <p className={`mono text-[11px] font-semibold uppercase tracking-[0.2em] ${tone.accent}`}>
          {unit}
        </p>
      </div>
      <p className="mt-3 text-[12px] leading-5 text-[var(--text-dim)]">{label}</p>
    </div>
  )
}
