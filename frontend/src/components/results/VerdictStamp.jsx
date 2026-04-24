import { motion } from "framer-motion"
import { Gavel, ShieldCheck } from "lucide-react"

import { fadeUp } from "../../lib/motion"

/*
 * Recommendation climax. Sage-tinted panel, large typographic verdict,
 * two "seals" showing the chosen strategy for answer + triage, and an
 * ordered list of rationale points. Animated in with a slight scale so
 * it reads like a stamp being pressed — not bouncy, just confident.
 */

export function VerdictStamp({ recommendation }) {
  const title =
    recommendation?.title ?? "Ship ML as default. Reserve the LLM for the tail."
  const summary =
    recommendation?.summary ??
    "At ten thousand tickets an hour, the local classifier is free and ~2 ms. The hosted model is dollars per hour and hundreds of milliseconds per call. Use the LLM for the rare tail and keep humans in the loop on weak retrieval."
  const rationale = Array.isArray(recommendation?.rationale_points)
    ? recommendation.rationale_points
    : []

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-[var(--r-2xl)] border border-[var(--line-sage)]"
      style={{
        background:
          "radial-gradient(900px 400px at 0% 0%, rgba(111,175,138,0.18), transparent 60%), linear-gradient(160deg, rgba(8,11,16,0.98), rgba(16,23,34,0.96) 60%, rgba(27,36,48,0.94))",
        boxShadow: "var(--shadow-sage)",
      }}
    >
      {/* top edge accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(111,175,138,0.8), transparent)",
        }}
        aria-hidden
      />
      {/* corner seal */}
      <div className="pointer-events-none absolute right-6 top-6 hidden md:block">
        <motion.div
          initial={{ rotate: -8, scale: 0.9, opacity: 0 }}
          animate={{ rotate: -8, scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          className="flex h-24 w-24 items-center justify-center rounded-full border-2 border-[var(--sage)]"
          style={{ boxShadow: "inset 0 0 28px rgba(111,175,138,0.2)" }}
        >
          <div className="text-center">
            <p className="mono text-[9px] font-semibold uppercase tracking-[0.28em] text-[var(--sage)]">
              Verdict
            </p>
            <p className="mt-1 font-display text-[22px] font-semibold leading-none text-[var(--text-hi)]">
              SHIP
            </p>
            <p className="mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--sage)]">
              v0.3
            </p>
          </div>
        </motion.div>
      </div>

      <div className="relative p-6 md:p-10">
        <span className="eyebrow eyebrow-sage">
          <Gavel size={11} strokeWidth={2.4} aria-hidden />
          Recommendation · the climax
        </span>

        <h2 className="mt-5 max-w-3xl font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--text-hi)] md:text-[52px]">
          {title}
        </h2>

        <p className="mt-4 max-w-3xl text-[15px] leading-8 text-[var(--text-dim)]">
          {summary}
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Seal
            eyebrow="Answer default"
            value={recommendation?.recommended_answer_strategy ?? "—"}
            hint="Retrieval-grounded unless the similarity threshold says otherwise."
          />
          <Seal
            eyebrow="Triage default"
            value={recommendation?.recommended_priority_strategy ?? "—"}
            hint="Local model first; LLM reserved for the tail or active escalation review."
          />
        </div>

        {rationale.length > 0 ? (
          <ol className="mt-8 grid gap-3">
            {rationale.slice(0, 4).map((point, i) => (
              <li
                key={`${point}-${i}`}
                className="flex items-start gap-4 rounded-xl border border-[var(--line)] bg-[rgba(255,255,255,0.03)] px-4 py-3"
              >
                <span className="mono mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--line-sage)] bg-[rgba(111,175,138,0.1)] text-[11px] font-semibold text-[var(--sage)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[14px] leading-7 text-[var(--text)]">{point}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-xl border border-[var(--line-sage)] bg-[rgba(111,175,138,0.06)] px-4 py-3">
          <ShieldCheck size={14} strokeWidth={2.2} className="text-[var(--sage)]" aria-hidden />
          <p className="text-[13px] leading-6 text-[var(--text-dim)]">
            We ship the call we can defend. Labels are weak; metrics are honest; the
            receipts drawer makes every claim auditable.
          </p>
        </div>
      </div>
    </motion.section>
  )
}

function Seal({ eyebrow, value, hint }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--line-sage)] bg-[rgba(111,175,138,0.06)] p-5">
      <div
        className="absolute inset-x-0 top-0 h-[1px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(111,175,138,0.6), transparent)",
        }}
        aria-hidden
      />
      <p className="mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--sage)]">
        {eyebrow}
      </p>
      <p className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-[var(--text-hi)]">
        {value}
      </p>
      <p className="mt-2 text-[12px] leading-6 text-[var(--text-dim)]">{hint}</p>
    </div>
  )
}
