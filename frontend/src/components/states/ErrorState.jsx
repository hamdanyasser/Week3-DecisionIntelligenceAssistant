import { motion } from "framer-motion"
import { AlertTriangle, RotateCcw } from "lucide-react"

import { CopyButton } from "../ui/CopyButton"

export function ErrorState({ message, correlationId, onRetry }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="mt-8 overflow-hidden rounded-[30px] border border-[var(--line-vermilion)]"
      style={{
        background:
          "radial-gradient(600px 300px at 0% 0%, rgba(216,74,58,0.16), transparent 60%), linear-gradient(160deg, rgba(8,11,16,0.98), rgba(16,23,34,0.96))",
        boxShadow: "var(--shadow-vermilion)",
      }}
    >
      <div className="p-6 md:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--line-vermilion)] bg-[rgba(216,74,58,0.12)]">
              <AlertTriangle size={16} strokeWidth={2.2} className="text-[#f0a29a]" aria-hidden />
            </span>
            <div>
              <p className="mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[#f0a29a]">
                The brief didn't finish
              </p>
              <p className="mt-2 max-w-2xl font-display text-[22px] font-semibold leading-snug tracking-[-0.015em] text-[var(--text-hi)]">
                {message ?? "The assistant could not complete the request."}
              </p>
              <p className="mt-2 max-w-2xl text-[13px] leading-6 text-[var(--text-dim)]">
                Try a more specific ticket. If it keeps failing, send the correlation ID
                to whoever operates the backend.
              </p>
            </div>
          </div>

          {onRetry ? (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-full border border-[var(--line-vermilion)] bg-[rgba(216,74,58,0.12)] px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f0a29a] transition hover:bg-[rgba(216,74,58,0.2)]"
            >
              <RotateCcw size={12} strokeWidth={2.4} />
              Try again
            </button>
          ) : null}
        </div>

        {correlationId ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--line)] bg-[rgba(255,255,255,0.03)] px-3 py-2">
            <div>
              <p className="mono text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--text-mute)]">
                Correlation ID
              </p>
              <p className="mono mt-1 break-all text-[11px] text-[var(--text)]">
                {correlationId}
              </p>
            </div>
            <CopyButton value={correlationId} label="Copy" />
          </div>
        ) : null}
      </div>
    </motion.section>
  )
}
