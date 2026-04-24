import { motion } from "framer-motion"
import {
  AlertTriangle,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Copy,
  Link2,
  MinusCircle,
  Zap,
} from "lucide-react"
import { useState } from "react"

import { cn } from "../../lib/cn"
import { formatCost, formatLatency } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"

function statusVisual(status) {
  if (status === "ok") return { tone: "signal-sage", Icon: CheckCircle2, label: "ready" }
  if (status === "unavailable")
    return { tone: "signal-slate", Icon: MinusCircle, label: "offline" }
  if (status === "malformed")
    return { tone: "signal-vermilion", Icon: AlertTriangle, label: "malformed" }
  if (status === "error") return { tone: "signal-vermilion", Icon: AlertTriangle, label: "error" }
  return { tone: "signal-slate", Icon: MinusCircle, label: "pending" }
}

export function AnswerDuel({ ragAnswer, nonRagAnswer }) {
  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel relative overflow-hidden p-6 md:p-8"
    >
      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="eyebrow">
            <Zap size={11} strokeWidth={2.4} aria-hidden />
            Answer · with vs without retrieved evidence
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--text-hi)] md:text-[44px]">
            Same ticket. Two drafts. One of them{" "}
            <span className="text-[var(--cyan)]">saw the history</span>.
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--text-dim)]">
            The RAG answer grounds itself in the retrieved cases above. The non-RAG
            answer only sees the customer message. If the first one references the cases
            and the second one doesn't, retrieval earned its cost.
          </p>
        </div>
      </header>

      <div className="mt-8 grid items-stretch gap-4 lg:grid-cols-[1fr_auto_1fr]">
        <AnswerCard
          variant="rag"
          title="RAG answer"
          subtitle="Grounded in retrieved cases"
          icon={Link2}
          payload={ragAnswer}
        />
        <VersusDivider />
        <AnswerCard
          variant="plain"
          title="Non-RAG answer"
          subtitle="LLM alone, no evidence"
          icon={Brain}
          payload={nonRagAnswer}
        />
      </div>
    </motion.section>
  )
}

function VersusDivider() {
  return (
    <div className="flex items-stretch justify-center lg:w-[64px]">
      <div className="relative flex w-full items-center justify-center">
        <div
          className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[var(--line-strong)] to-transparent lg:left-1/2 lg:top-0 lg:h-full lg:w-px lg:bg-gradient-to-b"
          aria-hidden
        />
        <span className="relative z-10 rounded-full border border-[var(--line-copper)] bg-[var(--obsidian)] px-3 py-1 font-display text-[12px] font-semibold tracking-[0.22em] text-[var(--amber-soft)]">
          VS
        </span>
      </div>
    </div>
  )
}

function AnswerCard({ variant, title, subtitle, icon: Icon, payload }) {
  const [copied, setCopied] = useState(false)
  const metrics = payload?.metrics ?? {}
  const status = metrics.status ?? "pending"
  const vis = statusVisual(status)
  const grounded = Boolean(payload?.grounded)
  const answer = payload?.answer

  const ring =
    variant === "rag"
      ? "border-[var(--line-cyan)] bg-[rgba(120,199,214,0.04)]"
      : "border-[var(--line)] bg-[rgba(255,255,255,0.025)]"

  const latencyRef = 1500
  const lat = typeof metrics.latency_ms === "number" ? metrics.latency_ms : null
  const latencyPct = lat !== null ? Math.min(100, (lat / latencyRef) * 100) : 0

  async function onCopy() {
    if (!answer) return
    try {
      await navigator.clipboard.writeText(answer)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      /* ignore clipboard blocks */
    }
  }

  return (
    <article className={cn("relative flex h-full flex-col gap-4 rounded-[26px] border p-5", ring)}>
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            className={cn(
              "flex h-10 w-10 items-center justify-center rounded-full border",
              variant === "rag"
                ? "border-[var(--line-cyan)] bg-[rgba(120,199,214,0.1)] text-[var(--cyan)]"
                : "border-[var(--line)] bg-[rgba(255,255,255,0.05)] text-[var(--text-dim)]"
            )}
          >
            <Icon size={15} strokeWidth={2.2} aria-hidden />
          </span>
          <div>
            <p className="font-display text-[18px] font-semibold leading-tight text-[var(--text-hi)]">
              {title}
            </p>
            <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-mute)]">
              {subtitle}
            </p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={`signal ${vis.tone}`}>
            <vis.Icon size={11} strokeWidth={2.4} />
            {vis.label}
          </span>
          {variant === "rag" && status === "ok" ? (
            <span
              className={cn(
                "mono text-[10px] uppercase tracking-[0.22em]",
                grounded ? "text-[var(--cyan)]" : "text-[var(--ochre)]"
              )}
            >
              {grounded ? "grounded" : "ungrounded"}
            </span>
          ) : null}
        </div>
      </header>

      <div className="relative min-h-[190px] rounded-xl border border-[var(--line)] bg-[rgba(8,11,16,0.5)] p-4">
        {status === "ok" && answer ? (
          <p className="text-[14px] leading-7 text-[var(--text)]">{answer}</p>
        ) : (
          <StatusPanel status={status} detail={metrics.error} />
        )}
        {status === "ok" && answer ? (
          <button
            type="button"
            onClick={onCopy}
            className="absolute right-2 top-2 flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--obsidian-2)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-mute)] transition hover:text-[var(--text-hi)]"
            aria-label="Copy answer"
          >
            {copied ? (
              <>
                <CheckCircle2 size={11} strokeWidth={2.4} className="text-[var(--sage)]" />
                Copied
              </>
            ) : (
              <>
                <Copy size={11} strokeWidth={2.4} />
                Copy
              </>
            )}
          </button>
        ) : null}
      </div>

      {payload?.supporting_note ? (
        <div className="rounded-lg border border-[var(--line)] bg-[rgba(255,255,255,0.02)] px-3 py-2">
          <div className="mono flex items-center gap-1.5 text-[10px] uppercase tracking-[0.22em] text-[var(--text-mute)]">
            <BookOpenCheck size={10} strokeWidth={2.4} />
            Supporting note
          </div>
          <p className="mt-1 text-[12px] leading-6 text-[var(--text-dim)]">
            {payload.supporting_note}
          </p>
        </div>
      ) : null}

      <footer className="mt-auto grid gap-3">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-mute)]">
              Wall-clock latency
            </span>
            <span className="mono text-[12px] text-[var(--text-hi)]">
              {formatLatency(lat)}
            </span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[rgba(255,255,255,0.05)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${latencyPct}%` }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{
                background:
                  variant === "rag"
                    ? "linear-gradient(90deg, var(--cyan-deep), var(--cyan))"
                    : "linear-gradient(90deg, var(--bronze-deep), var(--copper))",
              }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--line)] pt-3">
          <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-mute)]">
            Cost / call
          </span>
          <span className="mono text-[14px] font-semibold text-[var(--text-hi)]">
            {formatCost(metrics.cost_usd)}
          </span>
        </div>
      </footer>
    </article>
  )
}

function StatusPanel({ status, detail }) {
  const copy =
    status === "unavailable"
      ? {
          title: "Hosted model standby",
          body:
            detail ??
            "LLM_API_KEY is not configured in this environment. The product behaves correctly — nothing is fabricated — and every other panel on this page is still live.",
        }
      : status === "malformed"
        ? {
            title: "Malformed model response",
            body:
              detail ??
              "The model returned JSON that did not match our response schema. We refuse to render untrusted output.",
          }
        : status === "error"
          ? {
              title: "Provider call failed",
              body:
                detail ??
                "The hosted model rejected the request after retries. Try again, or open the receipts drawer for the correlation ID.",
            }
          : {
              title: "Pending",
              body: "Awaiting a model response.",
            }

  return (
    <div className="flex h-full flex-col items-start gap-2 text-[var(--text-dim)]">
      <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--slate)]">
        {copy.title}
      </p>
      <p className="text-[13px] leading-6">{copy.body}</p>
    </div>
  )
}
