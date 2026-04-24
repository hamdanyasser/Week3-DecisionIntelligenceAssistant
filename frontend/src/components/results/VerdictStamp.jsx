import { motion } from "framer-motion"
import { Gavel, ShieldCheck } from "lucide-react"

import { fadeUp } from "../../lib/motion"

/*
 * The climax. A forest-sealed verdict panel on paper: big display
 * headline, a rotated "SHIP" seal in the corner, two strategy seals,
 * and a short ordered rationale list.
 */

export function VerdictStamp({ recommendation }) {
  const title = recommendation?.title ?? "Ship the small one by default. Reserve the big one for the tail."
  const summary =
    recommendation?.summary ??
    "At ten thousand tickets an hour the small helper is free and runs in about twenty seconds. The big AI costs ten dollars an hour and takes over two. Use the small one as the default; call the big one in only when the small one is unsure."
  const rationale = Array.isArray(recommendation?.rationale_points) ? recommendation.rationale_points : []

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="relative overflow-hidden rounded-[var(--r-2xl)] border border-[var(--line-forest)]"
      style={{
        background:
          "radial-gradient(900px 380px at 0% 0%, rgba(31,67,50,0.08), transparent 60%), linear-gradient(180deg, var(--surface), var(--forest-pale))",
        boxShadow: "var(--shadow-seal)",
      }}
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(31,67,50,0.7), transparent)" }}
        aria-hidden
      />

      <div className="pointer-events-none absolute right-6 top-6 hidden md:block">
        <motion.div
          initial={{ rotate: -8, scale: 0.9, opacity: 0 }}
          animate={{ rotate: -8, scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}
          className="flex h-28 w-28 items-center justify-center rounded-full border-[3px] border-[var(--forest)]"
          style={{ boxShadow: "inset 0 0 20px rgba(31,67,50,0.08)" }}
        >
          <div className="text-center">
            <p className="mono text-[9px] font-semibold uppercase tracking-[0.28em] text-[var(--forest)]">Verdict</p>
            <p className="mt-1 font-display text-[24px] font-semibold leading-none text-[var(--forest-deep)]">SHIP</p>
            <p className="mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--forest)]">v0.4</p>
          </div>
        </motion.div>
      </div>

      <div className="relative p-6 md:p-10">
        <span className="eyebrow eyebrow-forest">
          <Gavel size={11} strokeWidth={2.4} aria-hidden />
          The decision · the moment this deck builds to
        </span>

        <h2 className="mt-5 max-w-3xl font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.025em] text-[var(--ink)] md:text-[52px]">
          {title}
        </h2>

        <p className="mt-4 max-w-3xl text-[15px] leading-8 text-[var(--dim)]">{summary}</p>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <Seal
            eyebrow="Which answer to ship"
            value={recommendation?.recommended_answer_strategy ?? "—"}
            hint="Use the grounded one when the match is good. Fall back to the plain one when no past case is close enough."
          />
          <Seal
            eyebrow="Which urgency call to trust"
            value={recommendation?.recommended_priority_strategy ?? "—"}
            hint="Lean on the small helper. Call in the big AI only when the small one is unsure or when escalation is on the line."
          />
        </div>

        {rationale.length > 0 ? (
          <ol className="mt-8 grid gap-3">
            {rationale.slice(0, 4).map((point, i) => (
              <li
                key={`${point}-${i}`}
                className="flex items-start gap-4 rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3"
              >
                <span className="mono mt-0.5 flex h-6 w-6 items-center justify-center rounded-full border border-[var(--line-forest)] bg-[var(--forest-pale)] text-[11px] font-semibold text-[var(--forest-deep)]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[14px] leading-7 text-[var(--body)]">{point}</span>
              </li>
            ))}
          </ol>
        ) : null}

        <div className="mt-8 flex flex-wrap items-center gap-3 rounded-[18px] border border-[var(--line-forest)] bg-[var(--surface)] px-4 py-3">
          <ShieldCheck size={14} strokeWidth={2.2} className="text-[var(--forest)]" aria-hidden />
          <p className="text-[13px] leading-6 text-[var(--dim)]">
            We ship the call we can defend. Labels are imperfect; metrics are
            honest; the receipts drawer makes every claim auditable.
          </p>
        </div>
      </div>
    </motion.section>
  )
}

function Seal({ eyebrow, value, hint }) {
  return (
    <div className="relative overflow-hidden rounded-[22px] border border-[var(--line-forest)] bg-[var(--surface)] p-5">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[1px]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(31,67,50,0.55), transparent)" }}
        aria-hidden
      />
      <p className="mono text-[10px] font-semibold uppercase tracking-[0.24em] text-[var(--forest-deep)]">{eyebrow}</p>
      <p className="mt-3 font-display text-[26px] font-semibold leading-tight tracking-[-0.015em] text-[var(--ink)]">{value}</p>
      <p className="mt-2 text-[12px] leading-6 text-[var(--dim)]">{hint}</p>
    </div>
  )
}
