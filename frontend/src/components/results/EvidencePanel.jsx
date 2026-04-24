import { motion } from "framer-motion"
import { AlertTriangle, CircleDot, Clock3, FileSearch } from "lucide-react"

import { cn } from "../../lib/cn"
import {
  formatDistance,
  formatLatency,
  formatResponseTime,
} from "../../lib/formatters"
import { fadeUp, staggerItem, staggerParent } from "../../lib/motion"
import { Badge } from "../ui/Badge"

function tickets(payload) {
  return Array.isArray(payload?.tickets) ? payload.tickets : []
}

function confidenceTone(confidence) {
  if (confidence === "strong") return "strong"
  if (confidence === "weak") return "weak"
  return "neutral"
}

function confidenceLabel(confidence) {
  if (confidence === "strong") return "Strong retrieval"
  if (confidence === "weak") return "Weak retrieval — treat answers with care"
  if (confidence === "empty") return "No matches above threshold"
  return "Retrieval complete"
}

export function EvidencePanel({ retrieval }) {
  const list = tickets(retrieval)
  const confidence = retrieval?.retrieval_confidence ?? null
  const tone = confidenceTone(confidence)
  const latency = retrieval?.metrics?.latency_ms
  const corpus = retrieval?.corpus_size

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel"
    >
      <header className="flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="eyebrow">
            <FileSearch size={12} strokeWidth={2.4} aria-hidden />
            Evidence · shown before any model output
          </p>
          <h2 className="mt-5 font-display text-3xl font-semibold leading-tight text-[var(--text-primary)] tracking-[-0.01em] md:text-[40px]">
            {list.length > 0
              ? `The ${list.length} closest past cases we could find.`
              : "No past cases were close enough to trust."}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--text-secondary)]">
            Ranked by L2 distance over TF-IDF. Cards dimmed below the
            calibrated distance threshold so a weak match can never hide.
          </p>
        </div>

        <div className="flex flex-col items-end gap-2">
          <Badge tone={tone} icon={tone === "strong" ? CircleDot : AlertTriangle}>
            {confidenceLabel(confidence)}
          </Badge>
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
            <Clock3 size={12} strokeWidth={2.2} aria-hidden />
            <span className="mono">
              {formatLatency(latency)} · {typeof corpus === "number" ? `${corpus.toLocaleString()} cases in corpus` : "—"}
            </span>
          </div>
        </div>
      </header>

      {list.length === 0 ? (
        <div className="mt-7 rounded-[28px] border border-dashed border-[var(--line-strong)] bg-[rgba(255,250,243,0.6)] p-6 text-sm leading-7 text-[var(--text-secondary)]">
          Nothing crossed the similarity threshold. The RAG answer below is
          flagged as ungrounded — prefer the local ML urgency call and have a
          human read the ticket before replying.
        </div>
      ) : (
        <motion.ol
          variants={staggerParent}
          initial="hidden"
          animate="visible"
          className="mt-7 grid gap-4"
        >
          {list.map((ticket) => (
            <TicketRow key={`${ticket.rank}-${ticket.ticket_id}`} ticket={ticket} />
          ))}
        </motion.ol>
      )}
    </motion.section>
  )
}

function TicketRow({ ticket }) {
  const weak = Boolean(ticket.low_similarity)
  const priority = ticket.weak_priority_label === "urgent" ? "alert" : "cool"

  return (
    <motion.li
      variants={staggerItem}
      className={cn("case-card", weak && "case-card-weak")}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full font-display text-sm font-semibold",
              weak
                ? "bg-[rgba(23,32,45,0.06)] text-[var(--text-secondary)]"
                : "bg-[var(--canvas-ink)] text-white"
            )}
          >
            {ticket.rank}
          </span>
          <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
            {ticket.company_handle ?? "unknown"}
          </p>
          <Badge tone={priority}>
            {ticket.weak_priority_label ?? "unknown"}
          </Badge>
          {weak ? <Badge tone="weak" icon={AlertTriangle}>weak match</Badge> : null}
        </div>

        <div className="mono flex items-center gap-3 text-xs text-[var(--text-muted)]">
          <span>dist {formatDistance(ticket.distance)}</span>
          <span className="h-1 w-1 rounded-full bg-[var(--text-muted)]" aria-hidden />
          <span>replied in {formatResponseTime(ticket.response_time_minutes)}</span>
        </div>
      </div>

      <div className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr]">
        <blockquote className="rounded-2xl border border-[var(--line-soft)] bg-white/60 px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Customer wrote
          </p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-primary)]">
            {ticket.inbound_text}
          </p>
        </blockquote>
        <blockquote className="rounded-2xl border border-[var(--line-soft)] bg-[rgba(195,142,79,0.06)] px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-deep)]">
            Support replied
          </p>
          <p className="mt-2 text-sm leading-7 text-[var(--text-primary)]">
            {ticket.reply_text}
          </p>
        </blockquote>
      </div>
    </motion.li>
  )
}
