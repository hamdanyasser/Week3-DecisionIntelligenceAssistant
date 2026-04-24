import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Activity, Scan } from "lucide-react"

import { cn } from "../../lib/cn"

const STAGES = [
  { title: "Looking up similar past cases",       body: "Searching 20,000 real customer conversations." },
  { title: "Drafting two possible replies",       body: "One uses the past cases. One goes in blind." },
  { title: "Scoring how urgent the ticket is",    body: "A small helper AI and a big AI both weigh in." },
]

export function LoadingState({ question }) {
  const reduced = useReducedMotion()
  const [i, setI] = useState(0)

  useEffect(() => {
    if (reduced) return undefined
    const id = window.setInterval(() => setI((p) => (p + 1) % STAGES.length), 1600)
    return () => window.clearInterval(id)
  }, [reduced])

  const current = STAGES[i]

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="panel relative mt-8 overflow-hidden p-8"
    >
      <div className="flex items-center gap-2 text-[var(--copper-deep)]">
        <Activity size={13} strokeWidth={2.4} aria-hidden />
        <p className="mono text-[10px] font-semibold uppercase tracking-[0.28em]">Running the cockpit</p>
        <span className="ml-1 h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--copper)]" aria-hidden />
      </div>

      <div className="mt-6 min-h-[88px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-display text-[34px] font-semibold leading-tight tracking-[-0.02em] text-[var(--ink)] md:text-[44px]">
              {current.title}…
            </p>
            <p className="mt-2 text-[14px] leading-7 text-[var(--dim)]">{current.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="relative mt-8 h-9 overflow-hidden rounded-full border border-[var(--line)] bg-[var(--paper-2)]">
        <div className="scan-sweep" />
        <div className="absolute inset-0 flex items-center justify-between px-4">
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--mute)]">
            <Scan className="mr-1 inline-block" size={10} strokeWidth={2.4} />
            Pipeline
          </p>
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--mute)]">
            Step {i + 1} / {STAGES.length}
          </p>
        </div>
      </div>

      <div className="mt-5 flex items-center gap-2">
        {STAGES.map((s, idx) => (
          <span key={s.title} className={cn("h-1 flex-1 overflow-hidden rounded-full bg-[var(--paper-3)]")}>
            <motion.span
              className="block h-full rounded-full bg-gradient-to-r from-[var(--copper-deep)] via-[var(--copper)] to-[var(--copper-deep)]"
              initial={{ width: "0%" }}
              animate={{ width: idx < i ? "100%" : idx === i ? "60%" : "0%" }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
        ))}
      </div>

      {question ? (
        <div className="mt-8 rounded-[18px] border border-[var(--line)] bg-[var(--paper-2)] px-4 py-3">
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--mute)]">Ticket in flight</p>
          <p className="mt-2 text-[14px] leading-7 text-[var(--body)]">{question}</p>
        </div>
      ) : null}
    </motion.section>
  )
}
