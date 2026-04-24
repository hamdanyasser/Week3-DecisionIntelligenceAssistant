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
    label: "Strong retrieval",
    Icon: CheckCircle2,
    className: "signal signal-cyan",
    sub: "Top match is inside the calibrated trust band.",
  },
  weak: {
    label: "Weak retrieval",
    Icon: AlertTriangle,
    className: "signal signal-ochre",
    sub: "Best distance is beyond the threshold — treat answers with care.",
  },
  empty: {
    label: "No matches",
    Icon: AlertTriangle,
    className: "signal signal-vermilion",
    sub: "Nothing crossed the similarity threshold.",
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
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(120,199,214,0.55), transparent)",
        }}
        aria-hidden
      />

      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <span className="eyebrow eyebrow-cyan">
            <BookOpenCheck size={11} strokeWidth={2.4} aria-hidden />
            Evidence · shown before any model output
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--text-hi)] md:text-[44px]">
            {list.length > 0 ? (
              <>
                The <span className="text-[var(--cyan)]">{list.length}</span> closest past cases
                we could find.
              </>
            ) : (
              "No past cases were close enough to trust."
            )}
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--text-dim)]">
            Ranked by L2 distance over TF-IDF. Cards below the calibrated threshold are
            dashed and dimmed so a weak match can never quietly hallucinate.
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
          <span className="mono text-[10px] uppercase tracking-[0.24em] text-[var(--text-mute)]">
            {typeof corpus === "number" ? `${corpus.toLocaleString()} cases in corpus` : "—"}
          </span>
        </div>
      </header>

      {/* threshold meter */}
      {typeof best === "number" && typeof threshold === "number" ? (
        <ThresholdMeter best={best} threshold={threshold} />
      ) : null}

      {list.length === 0 ? (
        <div className="mt-7 rounded-2xl border border-dashed border-[var(--line-vermilion)] bg-[rgba(216,74,58,0.06)] p-6 text-[14px] leading-7 text-[#f0a29a]">
          Nothing crossed the similarity threshold. The RAG answer below is flagged as
          ungrounded — prefer the local ML urgency call and have a human read the ticket
          before replying.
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
  // Visualize best-distance against the threshold. Closer-to-0 is better.
  const scale = Math.max(threshold * 1.3, 1.5)
  const bestPct = Math.min(100, (best / scale) * 100)
  const thresholdPct = Math.min(100, (threshold / scale) * 100)
  const good = best <= threshold
  return (
    <div className="mt-6 rounded-2xl border border-[var(--line)] bg-[rgba(255,255,255,0.03)] p-4">
      <div className="mb-2 flex items-center justify-between">
        <p className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-mute)]">
          Distance landscape (0 = identical)
        </p>
        <p className="mono text-[11px] text-[var(--text-dim)]">
          best <strong className="text-[var(--text-hi)]">{formatDistance(best)}</strong>
          <span className="mx-2 opacity-40">·</span>
          threshold <strong className={good ? "text-[var(--sage)]" : "text-[var(--vermilion)]"}>{formatDistance(threshold)}</strong>
        </p>
      </div>
      <div className="relative h-2 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.04)]">
        {/* trust band */}
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{
            width: `${thresholdPct}%`,
            background:
              "linear-gradient(90deg, rgba(111,175,138,0.35), rgba(120,199,214,0.18))",
          }}
          aria-hidden
        />
        {/* threshold marker */}
        <div
          className="absolute inset-y-[-4px] w-[2px] bg-[var(--vermilion)] shadow-[0_0_8px_rgba(216,74,58,0.6)]"
          style={{ left: `${thresholdPct}%` }}
          aria-hidden
        />
        {/* best distance pin */}
        <motion.div
          initial={{ left: 0, opacity: 0 }}
          animate={{ left: `${bestPct}%`, opacity: 1 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
          className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[var(--obsidian)] bg-[var(--cyan)] shadow-[0_0_12px_rgba(120,199,214,0.7)]"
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
        "relative rounded-2xl border p-5 transition-all",
        weak
          ? "border-dashed border-[var(--line)] bg-[rgba(255,255,255,0.02)] opacity-60"
          : "border-[var(--line)] bg-[rgba(255,255,255,0.035)] hover:border-[var(--line-cyan)]"
      )}
    >
      {!weak ? (
        <span
          className="pointer-events-none absolute inset-y-3 left-0 w-[3px] rounded-full"
          style={{
            background:
              "linear-gradient(180deg, rgba(120,199,214,0.8), rgba(120,199,214,0.2))",
          }}
          aria-hidden
        />
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "mono flex h-9 w-9 items-center justify-center rounded-full border text-[12px] font-semibold",
              weak
                ? "border-[var(--line)] text-[var(--text-mute)]"
                : "border-[var(--line-cyan)] bg-[rgba(120,199,214,0.1)] text-[var(--cyan)]"
            )}
          >
            {String(ticket.rank).padStart(2, "0")}
          </span>
          <div>
            <p className="font-display text-[17px] font-semibold text-[var(--text-hi)]">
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

        <div className="mono flex items-center gap-3 text-[11px] text-[var(--text-mute)]">
          <span>
            dist <strong className="text-[var(--text-hi)]">{formatDistance(ticket.distance)}</strong>
          </span>
          <span className="opacity-40">·</span>
          <span>
            replied in <strong className="text-[var(--text-hi)]">{formatResponseTime(ticket.response_time_minutes)}</strong>
          </span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <blockquote className="rounded-xl border border-[var(--line)] bg-[rgba(255,255,255,0.03)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Quote size={11} strokeWidth={2.4} className="text-[var(--text-mute)]" aria-hidden />
            <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-mute)]">
              Customer wrote
            </p>
          </div>
          <p className="mt-2 text-[14px] leading-7 text-[var(--text)]">
            {ticket.inbound_text}
          </p>
        </blockquote>
        <blockquote className="rounded-xl border border-[var(--line-copper)] bg-[rgba(224,164,88,0.06)] px-4 py-3">
          <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--amber-soft)]">
            Support replied
          </p>
          <p className="mt-2 text-[14px] leading-7 text-[var(--text)]">{ticket.reply_text}</p>
        </blockquote>
      </div>
    </motion.li>
  )
}
