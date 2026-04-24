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
      // clipboard blocked — fall back silently; user can still select the text
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-[var(--line-inverse-strong)]",
        "bg-white/5 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-white/74",
        "transition-colors hover:bg-white/10",
        className
      )}
    >
      {copied ? <Check size={12} strokeWidth={2.6} /> : <Copy size={12} strokeWidth={2.2} />}
      {copied ? "Copied" : label}
    </button>
  )
}
