import { motion } from "framer-motion"
import { ArrowUp, BookOpenCheck, Calculator, Scale } from "lucide-react"

import { fadeUp, staggerItem, staggerParent } from "../../lib/motion"

const PREVIEW = [
  {
    icon: BookOpenCheck,
    title: "Past cases first",
    body: "Real historical conversations ranked by similarity. Weak matches fade so they can't mislead.",
    tone: "teal",
  },
  {
    icon: Scale,
    title: "Two urgency calls",
    body: "A tiny local AI and a big hosted AI both read the same ticket. Agreement or conflict is called out explicitly.",
    tone: "red",
  },
  {
    icon: Calculator,
    title: "The real math",
    body: "Cost and time scaled to an actual production hour. The verdict writes itself.",
    tone: "copper",
  },
]

const TONE = {
  teal:   "border-[var(--line-teal)]   bg-[var(--teal-pale)]   text-[var(--teal-deep)]",
  red:    "border-[var(--line-red)]    bg-[var(--red-pale)]    text-[var(--red-deep)]",
  copper: "border-[var(--line-copper)] bg-[var(--copper-pale)] text-[var(--copper-deep)]",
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
        <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line-copper)] bg-[var(--copper-pale)]">
          <ArrowUp size={14} strokeWidth={2.4} className="text-[var(--copper-deep)]" aria-hidden />
        </span>
        <p className="mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--mute)]">
          Start with a ticket above
        </p>
      </div>

      <h2 className="mt-6 max-w-3xl font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[var(--ink)] md:text-[46px]">
        The cockpit stays quiet until you run it.
      </h2>
      <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--dim)]">
        Submit a ticket and three things happen in parallel — the past-case
        lookup, both drafts, both urgency calls — and land in one view. Here's
        the shape to expect.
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
            className="relative overflow-hidden rounded-[22px] border border-[var(--line)] bg-[var(--surface)] p-5"
          >
            <span className={`flex h-9 w-9 items-center justify-center rounded-full border ${TONE[tone]}`}>
              <Icon size={15} strokeWidth={2.2} aria-hidden />
            </span>
            <p className="mt-5 font-display text-[20px] font-semibold leading-tight text-[var(--ink)]">{title}</p>
            <p className="mt-2 text-[13px] leading-6 text-[var(--dim)]">{body}</p>
          </motion.article>
        ))}
      </motion.div>
    </motion.section>
  )
}
