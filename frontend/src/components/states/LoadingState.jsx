import { useEffect, useState } from "react"
import { AnimatePresence, motion, useReducedMotion } from "framer-motion"
import { Activity } from "lucide-react"

const STEPS = [
  {
    title: "Searching the archive",
    body: "Top-k nearest tickets from 20k paired inbound / reply cases.",
  },
  {
    title: "Drafting both answers",
    body: "RAG grounded in evidence; LLM on its own, for comparison.",
  },
  {
    title: "Scoring urgency two ways",
    body: "Local LogReg + hosted LLM zero-shot on the same text.",
  },
]

export function LoadingState({ question }) {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()

  useEffect(() => {
    if (reduced) return undefined
    const id = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % STEPS.length)
    }, 1500)
    return () => window.clearInterval(id)
  }, [reduced])

  const current = STEPS[index]

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="panel-dark mt-10"
    >
      <div className="flex items-center gap-2 text-[var(--accent-soft)]">
        <Activity size={14} strokeWidth={2.4} className="animate-pulse" aria-hidden />
        <p className="text-[11px] font-semibold uppercase tracking-[0.24em]">
          Building the brief
        </p>
      </div>

      <div className="mt-6 min-h-[72px]">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="font-display text-3xl font-semibold tracking-[-0.01em] text-[var(--text-inverse)] md:text-[40px]">
              {current.title}…
            </p>
            <p className="mt-2 text-sm leading-7 text-white/68">{current.body}</p>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center gap-2">
        {STEPS.map((step, i) => (
          <span
            key={step.title}
            className="h-1 flex-1 overflow-hidden rounded-full bg-white/8"
          >
            <motion.span
              className="block h-full rounded-full bg-[var(--accent-soft)]"
              initial={{ width: "0%" }}
              animate={{
                width: i < index ? "100%" : i === index ? "58%" : "0%",
              }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </span>
        ))}
      </div>

      {question ? (
        <div className="mt-8 rounded-2xl border border-white/8 bg-white/4 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-white/50">
            Current question
          </p>
          <p className="mt-2 text-sm leading-7 text-white/82">{question}</p>
        </div>
      ) : null}
    </motion.section>
  )
}
