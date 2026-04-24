import { motion } from "framer-motion"
import {
  AlertOctagon,
  Brain,
  CheckCircle2,
  Cpu,
  Equal,
  MinusCircle,
  Scale,
} from "lucide-react"

import { cn } from "../../lib/cn"
import { formatCost, formatLatency } from "../../lib/formatters"
import { fadeUp } from "../../lib/motion"
import { Gauge } from "../viz/Gauge"

function toneForLabel(label) {
  if (label === "urgent") return { tone: "vermilion", chip: "signal-vermilion" }
  if (label === "normal") return { tone: "sage",      chip: "signal-sage" }
  return { tone: "slate", chip: "signal-slate" }
}

export function UrgencyGauges({ mlPriority, llmPriority }) {
  const mlLabel = mlPriority?.label ?? null
  const llmLabel = llmPriority?.label ?? null
  const mlStatus = mlPriority?.metrics?.status ?? "pending"
  const llmStatus = llmPriority?.metrics?.status ?? "pending"

  const both = mlLabel !== null && llmLabel !== null
  const agree = both && mlLabel === llmLabel
  const conflict = both && mlLabel !== llmLabel

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel relative overflow-hidden p-6 md:p-8"
    >
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{ background: "linear-gradient(90deg, transparent, rgba(159,29,29,0.45), transparent)" }}
        aria-hidden
      />

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <span className="eyebrow eyebrow-red">
            <Scale size={11} strokeWidth={2.4} aria-hidden />
            Urgency · small helper AI vs. big AI
          </span>
          <h2 className="mt-5 font-display text-[32px] font-semibold leading-[1.08] tracking-[-0.02em] text-[var(--ink)] md:text-[44px]">
            {conflict ? (
              <>The two classifiers <span className="ink-red">disagree.</span></>
            ) : agree ? (
              <>Both say this is <span className="ink-red">{mlLabel.toUpperCase()}.</span></>
            ) : (
              "Urgency call"
            )}
          </h2>
          <p className="mt-3 max-w-2xl text-[14px] leading-7 text-[var(--dim)]">
            A small trained helper AI (2 ms, $0) and a big general AI
            (hundreds of ms, a fraction of a cent) read the same ticket.
            Watch where they agree — and where they don't.
          </p>
        </div>
        <AgreementBadge agree={agree} conflict={conflict} hasBoth={both} />
      </header>

      <div className="mt-8 grid items-stretch gap-3 lg:grid-cols-[1fr_auto_1fr]">
        <VerdictCard
          title="Small helper AI"
          subtitle="Trained locally · runs in 2 ms"
          icon={Cpu}
          label={mlLabel}
          confidence={mlPriority?.confidence}
          rationale={`${mlPriority?.model_name ?? "helper"} · trained on 100k past tickets`}
          metrics={mlPriority?.metrics}
          latencyRef={200}
          status={mlStatus}
        />
        <VersusAxis agree={agree} conflict={conflict} hasBoth={both} />
        <VerdictCard
          title="Big general AI"
          subtitle="Hosted model · runs remotely"
          icon={Brain}
          label={llmLabel}
          confidence={llmPriority?.confidence}
          rationale={llmPriority?.rationale}
          metrics={llmPriority?.metrics}
          latencyRef={1500}
          status={llmStatus}
        />
      </div>
    </motion.section>
  )
}

function AgreementBadge({ agree, conflict, hasBoth }) {
  if (!hasBoth) {
    return (
      <span className="signal signal-slate">
        <MinusCircle size={11} strokeWidth={2.4} />
        one side offline
      </span>
    )
  }
  if (conflict) {
    return (
      <span className="signal signal-vermilion">
        <AlertOctagon size={11} strokeWidth={2.4} />
        conflict
      </span>
    )
  }
  return (
    <span className="signal signal-sage">
      <Equal size={11} strokeWidth={2.4} />
      they agree
    </span>
  )
}

function VersusAxis({ agree, conflict, hasBoth }) {
  const state = !hasBoth ? "slate" : conflict ? "vermilion" : "sage"
  const cls =
    state === "vermilion"
      ? "text-[var(--red-deep)] border-[var(--line-red)] bg-[var(--red-pale)]"
      : state === "sage"
        ? "text-[var(--forest-deep)] border-[var(--line-forest)] bg-[var(--forest-pale)]"
        : "text-[var(--mute)] border-[var(--line)] bg-[var(--paper-2)]"
  return (
    <div className="flex items-stretch justify-center lg:w-[88px]">
      <div className="relative flex w-full items-center justify-center">
        <div
          className="absolute inset-x-0 top-1/2 h-px bg-gradient-to-r from-transparent via-[var(--line-strong)] to-transparent lg:left-1/2 lg:top-0 lg:h-full lg:w-px lg:bg-gradient-to-b"
          aria-hidden
        />
        <div className={cn("relative z-10 flex flex-col items-center gap-1 rounded-2xl border px-3 py-2.5", cls)}>
          <span className="font-display text-[14px] font-semibold tracking-[0.22em]">VS</span>
          <span className="mono text-[9px] font-semibold uppercase tracking-[0.2em]">
            {conflict ? "conflict" : agree ? "agree" : "pending"}
          </span>
        </div>
      </div>
    </div>
  )
}

function VerdictCard({ title, subtitle, icon: Icon, label, confidence, rationale, metrics, latencyRef, status }) {
  const v = toneForLabel(label)
  const unavailable = status !== "ok"

  const lat = typeof metrics?.latency_ms === "number" ? metrics.latency_ms : null
  const latencyPct = lat !== null ? Math.min(100, (lat / latencyRef) * 100) : 0

  return (
    <article
      className={cn(
        "relative flex h-full flex-col gap-5 rounded-[26px] border p-6",
        unavailable
          ? "border-[var(--line)] bg-[var(--paper-2)]"
          : label === "urgent"
            ? "border-[var(--line-red)] bg-[var(--red-pale)]"
            : "border-[var(--line-forest)] bg-[var(--forest-pale)]"
      )}
    >
      <header className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line)] bg-[var(--surface)]">
            <Icon size={15} strokeWidth={2.2} aria-hidden />
          </span>
          <div>
            <p className="font-display text-[18px] font-semibold leading-tight text-[var(--ink)]">{title}</p>
            <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--mute)]">{subtitle}</p>
          </div>
        </div>
        <span className={`signal ${v.chip}`}>
          {status === "ok" ? (
            <>
              <CheckCircle2 size={11} strokeWidth={2.4} />
              {label ?? "—"}
            </>
          ) : (
            <>
              <MinusCircle size={11} strokeWidth={2.4} />
              {status}
            </>
          )}
        </span>
      </header>

      <div className="flex items-center justify-center rounded-[22px] border border-[var(--line)] bg-[var(--surface)] py-3">
        <Gauge
          value={typeof confidence === "number" ? confidence : null}
          label={(label ?? "—").toString().toUpperCase()}
          caption={status === "ok" ? "model self-reported" : status}
          tone={v.tone}
          variantId={title.replace(/\s+/g, "-")}
        />
      </div>

      {rationale ? (
        <p className="rounded-[18px] border border-[var(--line)] bg-[var(--surface)] px-4 py-3 text-[13px] leading-6 text-[var(--dim)]">
          {rationale}
        </p>
      ) : null}

      <footer className="mt-auto grid gap-3">
        <div>
          <div className="mb-1 flex items-center justify-between">
            <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--mute)]">Time taken</span>
            <span className="mono text-[13px] text-[var(--ink)]">{formatLatency(lat)}</span>
          </div>
          <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-[var(--paper-3)]">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${latencyPct}%` }}
              transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
              className="h-full rounded-full"
              style={{
                background:
                  label === "urgent"
                    ? "linear-gradient(90deg, var(--red-deep), var(--red))"
                    : "linear-gradient(90deg, var(--forest-deep), var(--forest))",
              }}
            />
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-[var(--line)] pt-3">
          <span className="mono text-[10px] uppercase tracking-[0.22em] text-[var(--mute)]">Cost per call</span>
          <span className="mono text-[14px] font-semibold text-[var(--ink)]">{formatCost(metrics?.cost_usd)}</span>
        </div>
      </footer>
    </article>
  )
}
