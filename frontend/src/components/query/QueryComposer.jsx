import { motion } from "framer-motion"
import { ArrowUpRight, Command, Loader2, Radio } from "lucide-react"

import { cn } from "../../lib/cn"
import { fadeUp } from "../../lib/motion"

const SAMPLE_PROMPTS = [
  {
    label: "Account lockout",
    tone: "vermilion",
    text: "My account is locked and I cannot sign in to place an order.",
  },
  {
    label: "Double charge",
    tone: "vermilion",
    text: "I was charged twice for the same flight and need a refund today.",
  },
  {
    label: "Service outage",
    tone: "copper",
    text: "The app has been crashing all morning — is there an outage?",
  },
  {
    label: "Shipping question",
    tone: "cyan",
    text: "Where is my order? It was supposed to arrive yesterday.",
  },
]

const MAX_LEN = 500

export function QueryComposer({
  question,
  onQuestionChange,
  topK,
  onTopKChange,
  onSubmit,
  isLoading,
}) {
  const remaining = MAX_LEN - (question?.length ?? 0)
  const disabled = isLoading || !question || question.trim().length < 5

  return (
    <motion.section
      variants={fadeUp}
      initial="hidden"
      animate="visible"
      className="panel relative mt-8 overflow-hidden p-6 md:p-8"
    >
      {/* top edge copper accent */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(224,164,88,0.7), transparent)",
        }}
        aria-hidden
      />

      <form onSubmit={onSubmit}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="eyebrow">
              <Radio size={11} strokeWidth={2.4} aria-hidden />
              Inbound ticket
            </span>
            <span className="mono text-[10px] uppercase tracking-[0.24em] text-[var(--text-mute)]">
              Paste exactly what the customer wrote
            </span>
          </div>
          <span className="mono text-[11px] text-[var(--text-mute)]">
            <span className={remaining < 40 ? "text-[var(--ochre)]" : ""}>
              {Math.max(0, remaining)}
            </span>
            <span className="opacity-50"> / {MAX_LEN}</span>
          </span>
        </div>

        <label className="mt-5 block">
          <span className="sr-only">Customer ticket</span>
          <textarea
            value={question}
            onChange={(e) => onQuestionChange(e.target.value.slice(0, MAX_LEN))}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !disabled) {
                onSubmit(e)
              }
            }}
            rows={3}
            placeholder="e.g. My account is locked and I cannot sign in to place an order."
            className={cn(
              "w-full resize-none rounded-2xl border border-[var(--line-strong)] bg-[rgba(8,11,16,0.6)]",
              "px-5 py-4 font-display text-2xl leading-9 tracking-[-0.015em] text-[var(--text-hi)]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]",
              "placeholder:text-[var(--text-mute)] placeholder:font-sans placeholder:text-base placeholder:leading-7",
              "focus:border-[var(--copper)] focus:outline-none focus:ring-2 focus:ring-[rgba(224,164,88,0.2)]",
              "transition-colors"
            )}
          />
        </label>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-mute)]">
            Try one
          </span>
          {SAMPLE_PROMPTS.map((sample) => (
            <SampleChip
              key={sample.text}
              sample={sample}
              onClick={() => onQuestionChange(sample.text)}
              disabled={isLoading}
            />
          ))}
        </div>

        <div className="mt-6 flex flex-col gap-4 border-t border-[var(--line)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3">
            <span className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-mute)]">
              Top-k evidence
            </span>
            <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[rgba(255,255,255,0.03)] p-1">
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onTopKChange(n)}
                  disabled={isLoading}
                  className={cn(
                    "mono h-7 w-7 rounded-full text-[12px] font-semibold transition-all",
                    topK === n
                      ? "bg-[var(--copper)] text-[var(--text-hi)] shadow-[0_0_0_1px_rgba(224,164,88,0.4)]"
                      : "text-[var(--text-mute)] hover:text-[var(--text-hi)]",
                    "disabled:cursor-not-allowed disabled:opacity-50"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>

          <div className="flex items-center gap-3">
            <span className="hidden mono text-[10px] uppercase tracking-[0.22em] text-[var(--text-mute)] sm:inline">
              <Command className="mr-1 inline-block" size={11} strokeWidth={2.4} aria-hidden />
              / Ctrl + Enter
            </span>
            <RunButton disabled={disabled} isLoading={isLoading} />
          </div>
        </div>
      </form>
    </motion.section>
  )
}

function SampleChip({ sample, onClick, disabled }) {
  const tone =
    sample.tone === "vermilion"
      ? "hover:border-[var(--line-vermilion)] hover:text-[#f0a29a]"
      : sample.tone === "copper"
        ? "hover:border-[var(--line-copper)] hover:text-[var(--amber-soft)]"
        : "hover:border-[var(--line-cyan)] hover:text-[var(--cyan)]"
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group rounded-full border border-[var(--line)] bg-[rgba(255,255,255,0.03)] px-3 py-1.5 text-[12px] font-medium text-[var(--text-dim)]",
        "transition-all hover:-translate-y-px hover:bg-[rgba(255,255,255,0.06)]",
        "disabled:cursor-not-allowed disabled:opacity-50",
        tone
      )}
    >
      {sample.label}
    </button>
  )
}

function RunButton({ disabled, isLoading }) {
  return (
    <motion.button
      type="submit"
      disabled={disabled}
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18 }}
      className={cn(
        "group relative inline-flex items-center gap-2 overflow-hidden rounded-full px-6 py-3",
        "text-[12px] font-semibold uppercase tracking-[0.18em]",
        "text-[var(--text-hi)]",
        "border border-[var(--copper)]",
        "bg-gradient-to-b from-[var(--copper-bright)] to-[var(--copper)]",
        "shadow-[0_12px_36px_rgba(184,106,58,0.34)]",
        "disabled:cursor-not-allowed disabled:border-[var(--line)] disabled:bg-none disabled:bg-[rgba(255,255,255,0.04)] disabled:text-[var(--text-mute)] disabled:shadow-none"
      )}
    >
      <span className="relative z-10">
        {isLoading ? "Running" : "Run the cockpit"}
      </span>
      {isLoading ? (
        <Loader2 size={14} strokeWidth={2.4} className="relative z-10 animate-spin" aria-hidden />
      ) : (
        <ArrowUpRight size={14} strokeWidth={2.4} className="relative z-10" aria-hidden />
      )}
      {/* moving highlight */}
      {!disabled ? (
        <span
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          aria-hidden
        />
      ) : null}
    </motion.button>
  )
}
