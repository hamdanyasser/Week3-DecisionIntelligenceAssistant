import { motion } from "framer-motion"
import { ArrowDown } from "lucide-react"

import { fadeUpDelayed } from "../../lib/motion"
import { StakesCounter } from "./StakesCounter"

export function Hero() {
  return (
    <section className="panel-dark relative mt-2 overflow-hidden">
      <motion.p
        variants={fadeUpDelayed(0)}
        initial="hidden"
        animate="visible"
        className="eyebrow eyebrow-inverse"
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal-alert-ink)]" aria-hidden />
        Support operations / triage
      </motion.p>

      <motion.h1
        variants={fadeUpDelayed(0.06)}
        initial="hidden"
        animate="visible"
        className="mt-6 max-w-5xl font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.02em] text-[var(--text-inverse)] md:text-[76px]"
      >
        Ten thousand support tickets land every hour.
        <span className="block text-[var(--accent-soft)]">
          About four percent will hurt your NPS this week if you miss them.
        </span>
      </motion.h1>

      <motion.p
        variants={fadeUpDelayed(0.12)}
        initial="hidden"
        animate="visible"
        className="mt-6 max-w-3xl text-base leading-8 text-white/74 md:text-lg"
      >
        The Triage Cockpit pulls the ten most similar past cases, drafts two
        possible answers, scores urgency two ways, and tells you — with the
        math — which one to ship in production. Evidence, not vibes.
      </motion.p>

      <div className="mt-10">
        <StakesCounter />
      </div>

      <motion.div
        variants={fadeUpDelayed(0.28)}
        initial="hidden"
        animate="visible"
        className="mt-10 flex flex-wrap items-center gap-3 text-[12px] font-semibold uppercase tracking-[0.22em] text-white/52"
      >
        <ArrowDown size={14} strokeWidth={2.4} aria-hidden />
        Paste a real ticket below.
        <span className="mx-2 h-1 w-1 rounded-full bg-white/24" aria-hidden />
        One button. Ninety seconds.
      </motion.div>
    </section>
  )
}
