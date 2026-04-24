import { useEffect, useRef, useState } from "react"
import { motion, useReducedMotion } from "framer-motion"

// Animates a number from 0 to target over ~1400ms with ease-out-quint
// so the stakes "land" instead of flashing. Uses requestAnimationFrame —
// no third-party counter library.

function easeOutQuint(t) {
  return 1 - Math.pow(1 - t, 5)
}

function useAnimatedNumber(target, durationMs = 1400) {
  const reduced = useReducedMotion()
  const [value, setValue] = useState(reduced ? target : 0)
  const startRef = useRef(null)

  useEffect(() => {
    if (reduced) {
      setValue(target)
      return undefined
    }
    let frame
    const tick = (t) => {
      if (startRef.current === null) startRef.current = t
      const elapsed = t - startRef.current
      const progress = Math.min(1, elapsed / durationMs)
      setValue(Math.round(target * easeOutQuint(progress)))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [target, durationMs, reduced])

  return value
}

export function StakesCounter() {
  const hourly = useAnimatedNumber(10_000, 1500)
  const urgent = useAnimatedNumber(400, 1700)
  const cases = useAnimatedNumber(100_000, 1900)

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
      className="grid gap-4 md:grid-cols-3"
    >
      <Stat big={hourly.toLocaleString()} label="tickets / hour" tone="bone" />
      <Stat big={urgent.toLocaleString()} label="urgent ones (4%)" tone="alert" />
      <Stat
        big={`${(cases / 1000).toFixed(cases < 100_000 ? 1 : 0)}k`}
        label="real cases trained on"
        tone="quiet"
      />
    </motion.div>
  )
}

function Stat({ big, label, tone }) {
  const styles =
    tone === "alert"
      ? "border-[rgba(157,54,64,0.28)] bg-[rgba(157,54,64,0.12)]"
      : tone === "quiet"
        ? "border-white/10 bg-white/3"
        : "border-white/14 bg-white/4"

  const textColor = tone === "alert" ? "text-[#f6c5ca]" : "text-[var(--text-inverse)]"

  return (
    <div className={`rounded-3xl border px-6 py-5 backdrop-blur-sm ${styles}`}>
      <p
        className={`font-display text-5xl font-semibold leading-none tracking-[-0.02em] md:text-6xl ${textColor}`}
      >
        {big}
      </p>
      <p className="mt-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/58">
        {label}
      </p>
    </div>
  )
}
