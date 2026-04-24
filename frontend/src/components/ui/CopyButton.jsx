import { useState } from "react"
import { Check, Copy } from "lucide-react"

import { cn } from "../../lib/cn"

export function CopyButton({ value, label = "Copy", className }) {
  const [copied, setCopied] = useState(false)

  async function handleClick() {
    if (!value) return
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1400)
    } catch { /* clipboard blocked — ignore */ }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--surface)] px-3 py-1.5",
        "mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--dim)]",
        "transition hover:bg-[var(--paper-2)] hover:text-[var(--ink)]",
        className
      )}
    >
      {copied ? <Check size={11} strokeWidth={2.6} className="text-[var(--forest)]" /> : <Copy size={11} strokeWidth={2.2} />}
      {copied ? "Copied" : label}
    </button>
  )
}
