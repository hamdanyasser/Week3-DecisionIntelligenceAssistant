import { motion } from "framer-motion"
import { ArrowDown, Radio } from "lucide-react"

import { fadeUpDelayed } from "../../lib/motion"
import { StakesCounter } from "./StakesCounter"

/*
 * Editorial hero. Typography is the drama, not effects.
 * A quiet corner mark replaces the old radar SVG.
 */

function CornerMark() {
  return (
    <div className="pointer-events-none absolute right-8 top-8 hidden items-center gap-2 md:flex">
      <span className="mono text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--mute)]">
        № 01 · opening
      </span>
      <span className="h-px w-10 bg-[var(--line-strong)]" aria-hidden />
    </div>
  )
}

export function Hero() {
  return (
    <section className="panel-hero relative mt-2 p-8 md:p-12">
      <CornerMark />

      <div className="relative z-10 max-w-5xl">
        <motion.div
          variants={fadeUpDelayed(0)}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap items-center gap-3"
        >
          <span className="eyebrow">
            <Radio size={11} strokeWidth={2.4} aria-hidden />
            Support operations · one decision in 90 seconds
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUpDelayed(0.08)}
          initial="hidden"
          animate="visible"
          className="mt-7 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--ink)] md:text-[78px]"
        >
          Ten thousand support tickets
          <br />
          land every hour.
          <span className="mt-3 block font-display text-[28px] font-medium leading-[1.1] tracking-[-0.02em] text-[var(--body)] md:text-[48px]">
            Four percent of them <span className="ink-copper">decide your week.</span>
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUpDelayed(0.16)}
          initial="hidden"
          animate="visible"
          className="mt-6 max-w-2xl text-[15px] leading-8 text-[var(--dim)] md:text-base"
        >
          Paste any customer message below. In about a minute and a half the
          Cockpit pulls the ten most similar past cases, drafts two possible
          replies, scores how urgent the message is two different ways, and
          tells you — with the math at{" "}
          <span className="mono font-semibold text-[var(--ink)]">10,000 / hour</span> —
          which one to ship.
        </motion.p>

        <motion.div
          variants={fadeUpDelayed(0.26)}
          initial="hidden"
          animate="visible"
          className="mt-10"
        >
          <StakesCounter />
        </motion.div>

        <motion.div
          variants={fadeUpDelayed(0.36)}
          initial="hidden"
          animate="visible"
          className="mt-10 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--mute)]"
        >
          <ArrowDown size={13} strokeWidth={2.4} className="text-[var(--copper)]" aria-hidden />
          Paste a real ticket below
          <span className="h-[1px] w-10 bg-[var(--line-strong)]" aria-hidden />
          One button
          <span className="h-[1px] w-10 bg-[var(--line-strong)]" aria-hidden />
          Ninety seconds
        </motion.div>
      </div>
    </section>
  )
}
