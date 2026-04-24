import { cn } from "../../lib/cn"

const TONE_STYLES = {
  strong: "bg-[var(--signal-strong-soft)] text-[var(--signal-strong-ink)] border-[rgba(46,123,85,0.2)]",
  weak: "bg-[var(--signal-weak-soft)] text-[var(--signal-weak-ink)] border-[rgba(152,101,21,0.2)]",
  alert: "bg-[var(--signal-alert-soft)] text-[var(--signal-alert-ink)] border-[rgba(157,54,64,0.22)]",
  cool: "bg-[var(--signal-cool-soft)] text-[var(--signal-cool-ink)] border-[rgba(56,90,138,0.22)]",
  neutral: "bg-[rgba(23,32,45,0.05)] text-[var(--text-secondary)] border-[var(--line-soft)]",
  accent: "bg-[rgba(195,142,79,0.14)] text-[var(--accent-deep)] border-[var(--line-bronze)]",
  inverse: "bg-[rgba(255,255,255,0.06)] text-[var(--text-inverse)] border-[var(--line-inverse-strong)]",
}

export function Badge({ tone = "neutral", className, children, icon: Icon }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.14em]",
        TONE_STYLES[tone] ?? TONE_STYLES.neutral,
        className
      )}
    >
      {Icon ? <Icon size={12} strokeWidth={2.4} aria-hidden /> : null}
      {children}
    </span>
  )
}
