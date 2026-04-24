import { motion } from "framer-motion"
import { BookOpenCheck, Gavel, Lightbulb, Scale, Target } from "lucide-react"

import { cn } from "../../lib/cn"

/*
 * Visual spine running across the top of the results view. Five stages,
 * each a node with a signal colour; the connecting line animates from
 * left to right as the view mounts so the reviewer *feels* the pipeline
 * before reading anything. Pure SVG + framer-motion; no library.
 */

const STAGES = [
  { key: "stakes", label: "Stakes", icon: Target, tone: "copper" },
  { key: "evidence", label: "Evidence", icon: BookOpenCheck, tone: "cyan" },
  { key: "answers", label: "Answers", icon: Lightbulb, tone: "copper" },
  { key: "urgency", label: "Urgency", icon: Scale, tone: "vermilion" },
  { key: "decision", label: "Decision", icon: Gavel, tone: "sage" },
]

const TONE = {
  copper: { ring: "var(--amber)", text: "text-[var(--amber-soft)]", glow: "rgba(224,164,88,0.4)" },
  cyan: { ring: "var(--cyan)", text: "text-[var(--cyan)]", glow: "rgba(120,199,214,0.4)" },
  vermilion: { ring: "var(--vermilion)", text: "text-[#f0a29a]", glow: "rgba(216,74,58,0.4)" },
  sage: { ring: "var(--sage)", text: "text-[var(--sage)]", glow: "rgba(111,175,138,0.5)" },
}

export function DecisionPath({ activeIndex = STAGES.length - 1, className }) {
  return (
    <div className={cn("quiet px-5 py-5 md:px-7 md:py-6", className)}>
      <div className="flex items-start justify-between gap-3 pb-4">
        <div>
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--text-mute)]">
            Decision path
          </p>
          <p className="mt-1 text-[13px] leading-5 text-[var(--text-dim)]">
            One ticket, five stages, one verdict — feel the pipeline before you read it.
          </p>
        </div>
        <span className="metric-chip whitespace-nowrap">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--sage)]" />
          <strong>{Math.min(activeIndex + 1, STAGES.length)}</strong> / {STAGES.length}
        </span>
      </div>

      <div className="relative">
        {/* connecting line (static track) */}
        <div className="absolute left-5 right-5 top-[22px] h-px bg-[var(--line)]" aria-hidden />
        {/* connecting line (animated fill) */}
        <motion.div
          initial={{ scaleX: 0 }}
          animate={{ scaleX: Math.max(0, activeIndex) / Math.max(1, STAGES.length - 1) }}
          transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
          style={{ originX: 0 }}
          className="absolute left-5 right-5 top-[22px] h-px bg-gradient-to-r from-[var(--amber)] via-[var(--cyan)] to-[var(--sage)]"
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
                    "flex h-11 w-11 items-center justify-center rounded-full border bg-[var(--obsidian-2)] transition-all duration-500",
                    active ? "border-transparent" : "border-[var(--line)]"
                  )}
                  style={
                    active
                      ? {
                          borderColor: tone.ring,
                          boxShadow: `0 0 0 4px ${tone.glow}, inset 0 0 12px ${tone.glow}`,
                        }
                      : undefined
                  }
                >
                  <Icon
                    size={15}
                    strokeWidth={2.2}
                    className={active ? tone.text : "text-[var(--text-mute)]"}
                    aria-hidden
                  />
                </span>
                <p
                  className={cn(
                    "mono mt-3 text-[10px] font-semibold uppercase tracking-[0.22em]",
                    active ? tone.text : "text-[var(--text-mute)]"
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
