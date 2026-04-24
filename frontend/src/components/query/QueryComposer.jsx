import { motion } from "framer-motion"
import { ArrowUpRight, Command, Loader2, Radio } from "lucide-react"

import { cn } from "../../lib/cn"
import { fadeUp } from "../../lib/motion"

const SAMPLE_PROMPTS = [
  {
    label: "Account lockout",
    tone: "red",
    text: "My account is locked and I cannot sign in to place an order.",
  },
  {
    label: "Double charge",
    tone: "red",
    text: "I was charged twice for the same flight and need a refund today.",
  },
  {
    label: "App crashing",
    tone: "copper",
    text: "The app has been crashing all morning — is there an outage?",
  },
  {
    label: "Shipping question",
    tone: "teal",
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
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
        style={{
          background:
            "linear-gradient(90deg, transparent, rgba(168,93,31,0.55), transparent)",
        }}
        aria-hidden
      />

      <form onSubmit={onSubmit}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="eyebrow">
              <Radio size={11} strokeWidth={2.4} aria-hidden />
              Customer message
            </span>
            <span className="mono text-[10px] uppercase tracking-[0.24em] text-[var(--mute)]">
              Paste what the customer wrote
            </span>
          </div>
          <span className="mono text-[11px] text-[var(--mute)]">
            <span className={remaining < 40 ? "text-[var(--ochre)]" : ""}>
              {Math.max(0, remaining)}
            </span>
            <span className="opacity-60"> / {MAX_LEN}</span>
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
              "w-full resize-none rounded-[22px] border border-[var(--line-strong)] bg-[var(--surface-alt)]",
              "px-5 py-4 font-display text-2xl leading-9 tracking-[-0.015em] text-[var(--ink)]",
              "placeholder:text-[var(--mute)] placeholder:font-sans placeholder:text-base placeholder:leading-7",
              "focus:border-[var(--copper)] focus:outline-none focus:ring-4 focus:ring-[rgba(168,93,31,0.12)]",
              "transition-colors"
            )}
          />
        </label>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--mute)]">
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
            <span className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--mute)]">
              Past cases to look up
            </span>
            <div className="flex items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper-2)] p-1">
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => onTopKChange(n)}
                  disabled={isLoading}
                  className={cn(
                    "mono h-7 w-7 rounded-full text-[12px] font-semibold transition-all",
                    topK === n
                      ? "bg-[var(--copper)] text-white shadow-[0_0_0_1px_rgba(168,93,31,0.4)]"
                      : "text-[var(--mute)] hover:text-[var(--ink)]",
                    "disabled:cursor-not-allowed disabled:opacity-50"
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </label>

          <div className="flex items-center gap-3">
            <span className="hidden mono text-[10px] uppercase tracking-[0.22em] text-[var(--mute)] sm:inline">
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
    sample.tone === "red"
      ? "hover:border-[var(--line-red)] hover:text-[var(--red-deep)] hover:bg-[var(--red-pale)]"
      : sample.tone === "copper"
        ? "hover:border-[var(--line-copper)] hover:text-[var(--copper-deep)] hover:bg-[var(--copper-pale)]"
        : "hover:border-[var(--line-teal)] hover:text-[var(--teal-deep)] hover:bg-[var(--teal-pale)]"
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "rounded-full border border-[var(--line)] bg-[var(--surface)] px-3.5 py-1.5 text-[12px] font-medium text-[var(--body)]",
        "transition-all hover:-translate-y-px",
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
        "text-[12px] font-semibold uppercase tracking-[0.18em] text-white",
        "bg-[var(--copper)] border border-[var(--copper)]",
        "shadow-[0_8px_24px_rgba(168,93,31,0.22)]",
        "hover:bg-[var(--copper-deep)]",
        "disabled:cursor-not-allowed disabled:border-[var(--line-strong)] disabled:bg-[var(--paper-2)] disabled:text-[var(--mute)] disabled:shadow-none"
      )}
    >
      <span className="relative z-10">{isLoading ? "Running" : "Run the cockpit"}</span>
      {isLoading ? (
        <Loader2 size={14} strokeWidth={2.4} className="relative z-10 animate-spin" aria-hidden />
      ) : (
        <ArrowUpRight size={14} strokeWidth={2.4} className="relative z-10" aria-hidden />
      )}
      {!disabled ? (
        <span
          className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/30 to-transparent transition-transform duration-700 group-hover:translate-x-full"
          aria-hidden
        />
      ) : null}
    </motion.button>
  )
}
