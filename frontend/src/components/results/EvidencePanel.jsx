import { motion } from "framer-motion"
import {
  AlertTriangle,
  BookOpenCheck,
  CheckCircle2,
  Clock3,
  Quote,
} from "lucide-react"

import { cn } from "../../lib/cn"
import {
  formatDistance,
  formatLatency,
  formatResponseTime,
} from "../../lib/formatters"
import { fadeUp, staggerItem, staggerParent } from "../../lib/motion"

function tickets(payload) {
  return Array.isArray(payload?.tickets) ? payload.tickets : []
}

const CONFIDENCE_CONF = {
  strong: {
    label: "Good match",
    Icon: CheckCircle2,
    className: "signal signal-cyan",
  },
  weak: {
    label: "Weak match",
    Icon: AlertTriangle,
    className: "signal signal-ochre",
  },
  empty: {
    label: "No close match",
    Icon: AlertTriangle,
    className: "signal signal-vermilion",
  },
}

export function EvidencePanel({ retrieval }) {
  const list = tickets(retrieval)
  const confidence = retrieval?.retrieval_confidence ?? "empty"
  const conf = CONFIDENCE_CONF[confidence] ?? CONFIDENCE_CONF.empty
  const latency = retrieval?.metrics?.latency_ms
  const corpus = retrieval?.corpus_size
  const best = retrieval?.best_distance
  const threshold = retrieval?.distance_threshold

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel relative overflow-hidden p-6 md:p-8"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(15,103,115,0.45), transparent)" }}
        aria-hidden
      />

      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <span className="eyebrow eyebrow-teal">
            <BookOpenCheck size={11} strokeWidth={2.4} aria-hidden />
            Past cases · shown before any answer
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ink)] md:text-[44px]">
            {list.length > 0 ? (
              <>The <span className="ink-teal">{list.length}</span> closest past cases we could find.</>
            ) : (
              "No past cases were close enough to trust."
            )}
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--dim)]">
            Each card is a real historical conversation, ranked by how similar
            it is to the new ticket. Weak matches are faded so they can't
            quietly mislead the answer below.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <span className={conf.className}>
            <conf.Icon size={11} strokeWidth={2.4} aria-hidden />
            {conf.label}
          </span>
          <span className="metric-chip">
            <Clock3 size={11} strokeWidth={2.2} aria-hidden />
            <strong>{formatLatency(latency)}</strong>
          </span>
          <span className="mono text-[10px] uppercase tracking-[0.24em] text-[var(--mute)]">
            {typeof corpus === "number" ? `${corpus.toLocaleString()} cases searched` : "—"}
          </span>
        </div>
      </header>

      {typeof best === "number" && typeof threshold === "number" ? (
        <ThresholdMeter best={best} threshold={threshold} />
      ) : null}

      {list.length === 0 ? (
        <div className="mt-7 rounded-[22px] border border-dashed border-[var(--line-red)] bg-[var(--red-pale)] p-6 text-[14px] leading-7 text-[var(--red-deep)]">
          No past case is close enough. The grounded answer below is flagged as
          ungrounded — prefer the small helper AI's urgency call and have a
          human read the ticket before replying.
        </div>
      ) : (
        <motion.ol
          variants={staggerParent}
          initial="hidden"
          animate="visible"
          className="mt-7 grid gap-3"
        >
          {list.map((t) => (
            <TicketRow key={`${t.rank}-${t.ticket_id}`} ticket={t} />
          ))}
        </motion.ol>
      )}
    </motion.section>
  )
}

function ThresholdMeter({ best, threshold }) {
  const scale = Math.max(threshold * 1.3, 1.5)
  const bestPct = Math.min(100, (best / scale) * 100)
  const thresholdPct = Math.min(100, (threshold / scale) * 100)
  const good = best <= threshold
  return (
    <div className="mt-6 rounded-[22px] border border-[var(--line)] bg-[var(--paper-2)] p-4">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <p className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--mute)]">
          How close the top match is (0 = identical wording)
        </p>
        <p className="mono text-[11px] text-[var(--dim)]">
          top match <strong className="text-[var(--ink)]">{formatDistance(best)}</strong>
          <span className="mx-2 opacity-40">·</span>
          trust line <strong className={good ? "text-[var(--forest)]" : "text-[var(--red)]"}>{formatDistance(threshold)}</strong>
        </p>
      </div>
      <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-[var(--paper-3)]">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${thresholdPct}%`,
            background:
              "linear-gradient(90deg, rgba(31,67,50,0.34), rgba(15,103,115,0.22))",
          }}
          aria-hidden
        />
        <div
          className="absolute inset-y-[-4px] w-[2px] bg-[var(--red)]"
          style={{ left: `${thresholdPct}%` }}
          aria-hidden
        />
        <motion.div
          initial={{ left: 0, opacity: 0 }}
          animate={{ left: `${bestPct}%`, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-[var(--paper-2)] bg-[var(--teal)]"
          aria-hidden
        />
      </div>
    </div>
  )
}

function TicketRow({ ticket }) {
  const weak = Boolean(ticket.low_similarity)
  const priority = ticket.weak_priority_label === "urgent" ? "signal-vermilion" : "signal-slate"

  return (
    <motion.li
      variants={staggerItem}
      className={cn(
        "relative rounded-[22px] border p-5 transition-all",
        weak
          ? "border-dashed border-[var(--line)] bg-[var(--paper-2)] opacity-65"
          : "border-[var(--line)] bg-[var(--surface)] hover:border-[var(--line-teal)]"
      )}
    >
      {!weak ? (
        <span
          className="pointer-events-none absolute inset-y-3 left-0 w-[3px] rounded-full"
          style={{ background: "linear-gradient(180deg, var(--teal), rgba(15,103,115,0.2))" }}
          aria-hidden
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "mono flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-semibold",
              weak
                ? "border-[var(--line)] bg-[var(--paper-2)] text-[var(--mute)]"
                : "border-[var(--line-teal)] bg-[var(--teal-pale)] text-[var(--teal-deep)]"
            )}
          >
            {String(ticket.rank).padStart(2, "0")}
          </span>
          <div>
            <p className="font-display text-[17px] font-semibold text-[var(--ink)]">
              {ticket.company_handle ?? "unknown"}
            </p>
            <div className="mt-0.5 flex items-center gap-2">
              <span className={`signal ${priority}`}>
                <span className="signal-dot" />
                {ticket.weak_priority_label ?? "unknown"}
              </span>
              {weak ? (
                <span className="signal signal-ochre">
                  <AlertTriangle size={11} strokeWidth={2.4} />
                  weak match
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mono flex items-center gap-3 text-[11px] text-[var(--mute)]">
          <span>similarity <strong className="text-[var(--ink)]">{formatDistance(ticket.distance)}</strong></span>
          <span className="opacity-40">·</span>
          <span>replied in <strong className="text-[var(--ink)]">{formatResponseTime(ticket.response_time_minutes)}</strong></span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <blockquote className="rounded-[18px] border border-[var(--line)] bg-[var(--paper-2)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Quote size={11} strokeWidth={2.4} className="text-[var(--mute)]" aria-hidden />
            <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--mute)]">
              Customer wrote
            </p>
          </div>
          <p className="mt-2 text-[14px] leading-7 text-[var(--body)]">{ticket.inbound_text}</p>
        </blockquote>
        <blockquote className="rounded-[18px] border border-[var(--line-copper)] bg-[var(--copper-pale)] px-4 py-3">
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--copper-deep)]">
            Support replied
          </p>
          <p className="mt-2 text-[14px] leading-7 text-[var(--body)]">{ticket.reply_text}</p>
        </blockquote>
      </div>
    </motion.li>
  )
}
