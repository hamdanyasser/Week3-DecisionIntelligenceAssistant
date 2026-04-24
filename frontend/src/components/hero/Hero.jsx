import { motion } from "framer-motion"
import { ArrowDown, Radio } from "lucide-react"

import { fadeUpDelayed } from "../../lib/motion"
import { StakesCounter } from "./StakesCounter"

// Abstract data-stream decoration for the hero. Pure SVG, static lines
// with different opacities to suggest telemetry without animating.
function StreamDecoration() {
  return (
    <svg
      className="pointer-events-none absolute right-[-60px] top-[-40px] hidden h-[420px] w-[520px] md:block"
      viewBox="0 0 520 420"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="stream-copper" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E0A458" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#E0A458" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="stream-cyan" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#78C7D6" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#78C7D6" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* concentric arcs suggesting a radar */}
      {[120, 180, 240, 300, 360].map((r, i) => (
        <circle
          key={r}
          cx={380}
          cy={80}
          r={r}
          stroke={i % 2 === 0 ? "url(#stream-copper)" : "url(#stream-cyan)"}
          strokeWidth="1"
          fill="none"
          opacity={0.55 - i * 0.08}
        />
      ))}
      {/* data tick marks on the outer arc */}
      {Array.from({ length: 24 }).map((_, i) => {
        const a = (i / 24) * Math.PI * 2
        const x1 = 380 + Math.cos(a) * 362
        const y1 = 80 + Math.sin(a) * 362
        const x2 = 380 + Math.cos(a) * 370
        const y2 = 80 + Math.sin(a) * 370
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke="#E0A458"
            strokeWidth="1"
            opacity={0.2 + (i % 4 === 0 ? 0.3 : 0)}
          />
        )
      })}
    </svg>
  )
}

export function Hero() {
  return (
    <section className="panel-hero p-8 md:p-12">
      <StreamDecoration />

      <div className="relative z-10 max-w-5xl">
        <motion.div
          variants={fadeUpDelayed(0)}
          initial="hidden"
          animate="visible"
          className="flex flex-wrap items-center gap-3"
        >
          <span className="eyebrow eyebrow-vermilion">
            <Radio size={12} strokeWidth={2.4} aria-hidden />
            Support operations · triage
          </span>
          <span className="mono text-[11px] uppercase tracking-[0.28em] text-[var(--text-mute)]">
            Built on the TWCS dataset · 100k real tweets
          </span>
        </motion.div>

        <motion.h1
          variants={fadeUpDelayed(0.08)}
          initial="hidden"
          animate="visible"
          className="mt-7 font-display text-[44px] font-semibold leading-[1.02] tracking-[-0.03em] text-[var(--text-hi)] md:text-[84px]"
        >
          Ten thousand support tickets
          <br />
          land every hour.
          <span className="mt-3 block font-display text-[32px] font-medium leading-[1.08] tracking-[-0.02em] md:text-[56px]">
            Four percent of them <span className="ink-copper">decide your week</span>.
          </span>
        </motion.h1>

        <motion.p
          variants={fadeUpDelayed(0.16)}
          initial="hidden"
          animate="visible"
          className="mt-6 max-w-2xl text-[15px] leading-8 text-[var(--text-dim)] md:text-base"
        >
          The Triage Cockpit pulls the ten closest past cases, drafts two
          possible answers, scores urgency two ways, and tells you — with the
          math at <span className="mono text-[var(--text-hi)]">10,000 /hour</span>{" "}
          — which one to ship. Evidence, not vibes.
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
          className="mt-10 flex flex-wrap items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-[var(--text-mute)]"
        >
          <ArrowDown size={13} strokeWidth={2.4} className="text-[var(--amber-soft)]" aria-hidden />
          Paste a real ticket
          <span className="h-[1px] w-10 bg-[var(--line-strong)]" aria-hidden />
          One button
          <span className="h-[1px] w-10 bg-[var(--line-strong)]" aria-hidden />
          Ninety seconds
        </motion.div>
      </div>
    </section>
  )
}
