import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

/*
 * Three large editorial stats. Numbers ease from 0 to target with
 * requestAnimationFrame — no counter library. Each stat is a plain-English
 * fact anyone can repeat: tickets/hour, the urgent fraction, and what it
 * would cost to run a big AI on every one of them.
 */

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5)
}

function useAnimatedNumber(target, durationMs = 1500) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? target : 0)
  const startRef = useRef(null)

  useEffect(() => {
    if (reduced) { setValue(target); return undefined }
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
      className="grid gap-4 md:grid-cols-3"
    >
      <Stat
        big={hourly.toLocaleString()}
        unit="tickets / hour"
        label="arrive for the support team"
        color="teal"
      />
      <Stat
        big={urgent.toLocaleString()}
        unit="are genuinely urgent"
        label="lose customers if missed"
        color="red"
      />
      <Stat
        big={`$${budget}`}
        unit="per hour"
        label="to run the big AI on all of them"
        color="copper"
      />
    </motion.div>
  )
}

function Stat({ big, unit, label, color }) {
  const tone =
    color === "red"
      ? {
          bg: "bg-[var(--red-pale)]",
          border: "border-[var(--line-red)]",
          big: "text-[var(--red)]",
          chip: "text-[var(--red-deep)]",
        }
      : color === "copper"
        ? {
            bg: "bg-[var(--copper-pale)]",
            border: "border-[var(--line-copper)]",
            big: "text-[var(--copper)]",
            chip: "text-[var(--copper-deep)]",
          }
        : {
            bg: "bg-[var(--teal-pale)]",
            border: "border-[var(--line-teal)]",
            big: "text-[var(--teal)]",
            chip: "text-[var(--teal-deep)]",
          }

  return (
    <div className={`relative rounded-[22px] border ${tone.border} ${tone.bg} px-6 py-5`}>
      <p className={`font-display text-[56px] font-semibold leading-none tracking-[-0.03em] md:text-[68px] ${tone.big}`}>
        {big}
      </p>
      <p className={`mono mt-4 text-[11px] font-semibold uppercase tracking-[0.2em] ${tone.chip}`}>
        {unit}
      </p>
      <p className="mt-2 text-[13px] leading-6 text-[var(--dim)]">{label}</p>
    </div>
  )
}
