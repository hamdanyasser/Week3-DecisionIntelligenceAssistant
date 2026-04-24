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
    } catch {
      /* ignore clipboard block */
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[rgba(255,255,255,0.05)] px-3 py-1.5",
        "mono text-[10px] font-semibold uppercase tracking-[0.22em] text-[var(--text-dim)]",
        "transition hover:bg-[rgba(255,255,255,0.08)] hover:text-[var(--text-hi)]",
        className
      )}
    >
      {copied ? <Check size={11} strokeWidth={2.6} /> : <Copy size={11} strokeWidth={2.2} />}
      {copied ? "Copied" : label}
    </button>
  )
}
