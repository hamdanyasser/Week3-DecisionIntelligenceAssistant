import { motion } from "framer-motion"
import { BookOpenCheck, Gavel, Lightbulb, Scale, Target } from "lucide-react"

import { cn } from "../../lib/cn"

/*
 * Editorial five-stage timeline. Each node is a colored dot connected by a
 * hairline that fills left-to-right on mount. Labels use plain English so
 * someone with zero technical background can read it.
 */

const STAGES = [
  { key: "stakes",   label: "Ticket arrives",   icon: Target,          tone: "copper" },
  { key: "evidence", label: "Past cases",       icon: BookOpenCheck,   tone: "teal" },
  { key: "answers",  label: "Two drafts",       icon: Lightbulb,       tone: "copper" },
  { key: "urgency",  label: "Urgency score",    icon: Scale,           tone: "red" },
  { key: "decision", label: "Verdict",          icon: Gavel,           tone: "forest" },
]

const TONE = {
  copper: { ring: "var(--copper)", text: "text-[var(--copper-deep)]",  bg: "bg-[var(--copper-pale)]" },
  teal:   { ring: "var(--teal)",   text: "text-[var(--teal-deep)]",    bg: "bg-[var(--teal-pale)]" },
  red:    { ring: "var(--red)",    text: "text-[var(--red-deep)]",     bg: "bg-[var(--red-pale)]" },
  forest: { ring: "var(--forest)", text: "text-[var(--forest-deep)]",  bg: "bg-[var(--forest-pale)]" },
}

export function DecisionPath({ activeIndex = STAGES.length - 1, className }) {
  return (
    <div className={cn("quiet px-5 py-5 md:px-7 md:py-6", className)}>
      <div className="flex items-start justify-between gap-3 pb-4">
        <div>
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--mute)]">
            Decision path
          </p>
          <p className="mt-1 text-[13px] leading-5 text-[var(--dim)]">
            One ticket, five steps, one verdict — feel the pipeline before you read it.
          </p>
        </div>
        <span className="metric-chip whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--forest)]" />
          <strong>{Math.min(activeIndex + 1, STAGES.length)}</strong> / {STAGES.length}
        </span>
      </div>

      <div className="relative">
        <div className="absolute left-5 right-5 top-[22px] h-px bg-[var(--line-strong)]" aria-hidden />
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.max(0, activeIndex) / Math.max(1, STAGES.length - 1) }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ originX: 0 }}
          className="absolute left-5 right-5 top-[22px] h-px bg-gradient-to-r from-[var(--copper)] via-[var(--teal)] to-[var(--forest)]"
          aria-hidden
        />

        <ol className="relative grid grid-cols-5 gap-2">
          {STAGES.map((stage, i) => {
            const active = i <= activeIndex
            const tone = TONE[stage.tone]
            const Icon = stage.icon
            return (
              <motion.li
                key={stage.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1], delay: 0.08 * i }}
                className="flex flex-col items-center"
              >
                <span
                  className={cn(
                    "flex h-11 w-11 items-center justify-center rounded-full border transition-all duration-500",
                    active ? tone.bg : "bg-[var(--surface)]"
                  )}
                  style={{ borderColor: active ? tone.ring : "var(--line-strong)" }}
                >
                  <Icon
                    size={15}
                    strokeWidth={2.2}
                    className={active ? tone.text : "text-[var(--faint)]"}
                    aria-hidden
                  />
                </span>
                <p
                  className={cn(
                    "mono mt-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-center",
                    active ? tone.text : "text-[var(--mute)]"
                  )}
                >
                  {stage.label}
                </p>
              </motion.li>
            )
          })}
        </ol>
      </div>
    </div>
  )
}
