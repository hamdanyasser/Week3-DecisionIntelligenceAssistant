import { motion } from "framer-motion"
import { ArrowUp, BookOpenCheck, Calculator, Scale } from "lucide-react"

import { fadeUp, staggerItem, staggerParent } from "../../lib/motion"

const PREVIEW = [
  {
    icon: BookOpenCheck,
    title: "Evidence first",
    body: "Past cases ranked by distance. Weak matches visibly degrade so hallucination has nowhere to hide.",
    tone: "cyan",
  },
  {
    icon: Scale,
    title: "Two urgency calls",
    body: "A ~2 ms local classifier and a hosted LLM score the same ticket. Agreement or conflict shown explicitly.",
    tone: "vermilion",
  },
  {
    icon: Calculator,
    title: "The 10k math",
    body: "Cost and latency at a realistic hour. The recommendation writes itself.",
    tone: "copper",
  },
]

const TONE = {
  cyan: "border-[var(--line-cyan)] bg-[rgba(120,199,214,0.06)] text-[var(--cyan)]",
  vermilion: "border-[var(--line-vermilion)] bg-[rgba(216,74,58,0.06)] text-[#f0a29a]",
  copper: "border-[var(--line-copper)] bg-[rgba(224,164,88,0.06)] text-[var(--amber-soft)]",
}

export function EmptyState() {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel mt-8 p-6 md:p-8"
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-copper)] bg-[rgba(224,164,88,0.08)]">
          <ArrowUp size={14} strokeWidth={2.4} className="text-[var(--amber-soft)]" aria-hidden />
        </span>
        <p className="mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--text-mute)]">
          Start with a ticket above
        </p>
      </div>

      <h2 className="mt-6 max-w-3xl font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--text-hi)] md:text-[46px]">
        The cockpit stays dark until you run it.
      </h2>
      <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--text-dim)]">
        Submit a ticket and three things happen in parallel — retrieval, both drafts,
        both urgency calls — and land in one view. Here's the shape to expect.
      </p>

      <motion.div
        variants={staggerParent}
        initial="hidden"
        animate="visible"
        className="mt-8 grid gap-3 md:grid-cols-3"
      >
        {PREVIEW.map(({ icon: Icon, title, body, tone }) => (
          <motion.article
            key={title}
            variants={staggerItem}
            className="relative overflow-hidden rounded-2xl border border-[var(--line)] bg-[rgba(255,255,255,0.025)] p-5"
          >
            <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${TONE[tone]}`}>
              <Icon size={15} strokeWidth={2.2} aria-hidden />
            </span>
            <p className="mt-5 font-display text-[20px] font-semibold leading-tight text-[var(--text-hi)]">
              {title}
            </p>
            <p className="mt-2 text-[13px] leading-6 text-[var(--text-dim)]">{body}</p>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  )
}
