import { motion } from "framer-motion"
import { ArrowRight, Loader2, MessagesSquare } from "lucide-react"

import { cn } from "../../lib/cn"
import { fadeUp } from "../../lib/motion"
import { Button } from "../ui/Button"

const SAMPLE_PROMPTS = [
  "My account is locked and I cannot sign in to place an order.",
  "I was charged twice for the same flight and need a refund today.",
  "The app has been crashing all morning — is there an outage?",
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
      className="panel mt-10"
    >
      <form onSubmit={onSubmit}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="eyebrow">
            <MessagesSquare size={12} strokeWidth={2.4} aria-hidden />
            Customer message
          </p>
          <p className="mono text-[11px] text-[var(--text-muted)]">
            {Math.max(0, remaining)} / {MAX_LEN}
          </p>
        </div>

        <label className="mt-5 block">
          <span className="sr-only">Customer ticket</span>
          <textarea
            value={question}
            onChange={(event) =>
              onQuestionChange(event.target.value.slice(0, MAX_LEN))
            }
            onKeyDown={(event) => {
              if (
                (event.metaKey || event.ctrlKey) &&
                event.key === "Enter" &&
                !disabled
              ) {
                onSubmit(event)
              }
            }}
            rows={4}
            placeholder="Paste the customer message exactly as the team received it."
            className={cn(
              "w-full resize-none rounded-[28px] border border-[var(--line-soft)] bg-[rgba(255,251,245,0.9)]",
              "px-5 py-4 font-display text-xl leading-8 tracking-[-0.01em] text-[var(--text-primary)]",
              "shadow-[inset_0_1px_0_rgba(255,255,255,0.6)]",
              "placeholder:text-[var(--text-muted)] placeholder:font-sans placeholder:text-base",
              "focus:outline-none focus:border-[var(--accent-strong)] focus:ring-2 focus:ring-[rgba(195,142,79,0.2)]",
              "transition-colors"
            )}
          />
        </label>

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
            Try one
          </span>
          {SAMPLE_PROMPTS.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => onQuestionChange(sample)}
              disabled={isLoading}
              className={cn(
                "rounded-full border border-[var(--line-soft)] bg-white/60 px-3.5 py-1.5",
                "text-xs font-medium text-[var(--text-secondary)]",
                "transition-all hover:-translate-y-px hover:border-[var(--line-bronze)] hover:text-[var(--text-primary)]",
                "disabled:cursor-not-allowed disabled:opacity-60"
              )}
            >
              {sample.length > 48 ? `${sample.slice(0, 48)}…` : sample}
            </button>
          ))}
        </div>

        <div className="mt-7 flex flex-col gap-4 border-t border-[var(--line-soft)] pt-5 sm:flex-row sm:items-center sm:justify-between">
          <label className="flex items-center gap-3 text-sm text-[var(--text-secondary)]">
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-muted)]">
              Top-k evidence
            </span>
            <select
              value={topK}
              onChange={(event) => onTopKChange(Number(event.target.value))}
              disabled={isLoading}
              className={cn(
                "mono rounded-full border border-[var(--line-soft)] bg-white/70 px-3 py-1.5 text-sm",
                "focus:outline-none focus:border-[var(--accent-strong)]"
              )}
            >
              {[3, 4, 5, 6, 7, 8].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </label>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            disabled={disabled}
            icon={isLoading ? Loader2 : ArrowRight}
            iconTrailing
            className={isLoading ? "[&>svg]:animate-spin" : ""}
          >
            {isLoading ? "Building the brief" : "Run the cockpit"}
          </Button>
        </div>

        <p className="mt-3 text-[11px] text-[var(--text-muted)]">
          Press <span className="mono">⌘ / Ctrl + Enter</span> to submit.
        </p>
      </form>
    </motion.section>
  )
}
