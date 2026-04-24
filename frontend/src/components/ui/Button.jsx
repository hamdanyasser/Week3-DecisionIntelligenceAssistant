import { motion } from "framer-motion"

import { cn } from "../../lib/cn"

const VARIANT_STYLES = {
  primary:
    "bg-[var(--canvas-ink)] text-[var(--text-inverse)] border-transparent hover:bg-[var(--canvas-ink-3)]",
  ghost:
    "bg-transparent text-[var(--text-primary)] border-[var(--line-strong)] hover:bg-[rgba(23,32,45,0.04)]",
  ghostInverse:
    "bg-transparent text-[var(--text-inverse)] border-[var(--line-inverse-strong)] hover:bg-[rgba(255,255,255,0.06)]",
  accent:
    "bg-[var(--accent-strong)] text-white border-transparent hover:bg-[var(--accent-deep)]",
  soft:
    "bg-[rgba(255,250,243,0.78)] text-[var(--text-primary)] border-[var(--line-soft)] hover:bg-[rgba(255,250,243,0.95)]",
}

const SIZE_STYLES = {
  sm: "px-3.5 py-2 text-xs tracking-[0.14em]",
  md: "px-5 py-3 text-sm tracking-[0.14em]",
  lg: "px-7 py-4 text-sm tracking-[0.16em]",
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  disabled,
  children,
  icon: Icon,
  iconTrailing,
  ...rest
}) {
  return (
    <motion.button
      whileHover={disabled ? undefined : { y: -1 }}
      whileTap={disabled ? undefined : { scale: 0.985 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-full border font-semibold uppercase",
        "transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-55",
        VARIANT_STYLES[variant] ?? VARIANT_STYLES.primary,
        SIZE_STYLES[size] ?? SIZE_STYLES.md,
        className
      )}
      {...rest}
    >
      {Icon && !iconTrailing ? <Icon size={16} strokeWidth={2.2} aria-hidden /> : null}
      <span>{children}</span>
      {Icon && iconTrailing ? <Icon size={16} strokeWidth={2.2} aria-hidden /> : null}
    </motion.button>
  )
}
