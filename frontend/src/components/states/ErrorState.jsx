import { motion } from "framer-motion"
import { AlertTriangle } from "lucide-react"

import { CopyButton } from "../ui/CopyButton"

export function ErrorState({ message, correlationId, onRetry }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
      className="mt-10 rounded-[30px] border border-[rgba(157,54,64,0.22)] bg-[var(--signal-alert-soft)] p-6 text-[var(--signal-alert-ink)] shadow-[0_18px_40px_rgba(157,54,64,0.08)]"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(157,54,64,0.3)] bg-white/70">
            <AlertTriangle size={16} strokeWidth={2.2} aria-hidden />
          </span>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em]">
              The brief didn't finish
            </p>
            <p className="mt-2 max-w-2xl font-display text-xl font-semibold leading-snug tracking-[-0.01em]">
              {message ?? "The assistant could not complete the request."}
            </p>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[rgba(157,54,64,0.84)]">
              Try a more specific ticket — something a real customer would
              write. If it keeps happening, send the correlation ID to
              whoever runs the backend.
            </p>
          </div>
        </div>

        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-full border border-[rgba(157,54,64,0.4)] bg-white/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--signal-alert-ink)] transition hover:bg-white"
          >
            Try again
          </button>
        ) : null}
      </div>

      {correlationId ? (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[rgba(157,54,64,0.22)] bg-white/50 px-3 py-2 text-[rgba(157,54,64,0.84)]">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.22em]">
              Correlation ID
            </p>
            <p className="mono mt-1 break-all text-xs">{correlationId}</p>
          </div>
          <CopyButton
            value={correlationId}
            label="Copy"
            className="border-[rgba(157,54,64,0.4)] bg-white/60 text-[var(--signal-alert-ink)]"
          />
        </div>
      ) : null}
    </motion.section>
  )
}
