import { motion } from "framer-motion"
import { ArrowUp, BookOpenCheck, Calculator, Scale } from "lucide-react"

import { fadeUp, staggerItem, staggerParent } from "../../lib/motion"

const PREVIEW = [
  {
    icon: BookOpenCheck,
    title: "Evidence first",
    body: "Ranked past cases with similarity distances. Weak matches visibly degrade so hallucination has nowhere to hide.",
  },
  {
    icon: Scale,
    title: "Both urgency calls",
    body: "A 2-millisecond local model and a 500-ms hosted LLM score the same ticket. You see where they agree and where they don't.",
  },
  {
    icon: Calculator,
    title: "The 10k math",
    body: "Per-call cost and latency scaled to a realistic hour. The recommendation writes itself.",
  },
]

export function EmptyState() {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel mt-10"
    >
      <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--canvas-ink)] text-white">
          <ArrowUp size={14} strokeWidth={2.4} aria-hidden />
        </span>
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">
          Start with a ticket above
        </p>
      </div>

      <h2 className="mt-6 max-w-4xl font-display text-3xl font-semibold leading-tight tracking-[-0.01em] text-[var(--text-primary)] md:text-[44px]">
        The cockpit stays quiet until you run it.
      </h2>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">
        When you submit, three things happen in parallel — retrieval, two
        drafts, two urgency calls — and land in one viewport. Here's the
        shape of what to expect.
      </p>

      <motion.div
        variants={staggerParent}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-4 md:grid-cols-3"
      >
        {PREVIEW.map(({ icon: Icon, title, body }) => (
          <motion.article
            key={title}
            variants={staggerItem}
            className="rounded-[24px] border border-[var(--line-soft)] bg-[rgba(255,250,243,0.72)] p-5"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-bronze)] bg-[rgba(195,142,79,0.1)] text-[var(--accent-deep)]">
              <Icon size={16} strokeWidth={2.2} aria-hidden />
            </span>
            <p className="mt-5 font-display text-xl font-semibold text-[var(--text-primary)]">
              {title}
            </p>
            <p className="mt-2 text-sm leading-7 text-[var(--text-secondary)]">
              {body}
            </p>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  )
}
