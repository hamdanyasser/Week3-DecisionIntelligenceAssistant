import { motion } from "framer-motion"

import { cn } from "../../lib/cn"
import { fadeUp } from "../../lib/motion"

export function Card({
  tone = "paper",
  as: Component = motion.section,
  className,
  children,
  ...rest
}) {
  const base =
    tone === "dark"
      ? "panel-dark"
      : tone === "quiet"
        ? "quiet-panel"
        : tone === "quietDark"
          ? "quiet-panel-dark"
          : tone === "editorial"
            ? "editorial-card"
            : "panel"

  if (Component === motion.section) {
    return (
      <motion.section
        variants={fadeUp}
        initial="hidden"
        animate="visible"
        className={cn(base, className)}
        {...rest}
      >
        {children}
      </motion.section>
    )
  }

  return (
    <Component className={cn(base, className)} {...rest}>
      {children}
    </Component>
  )
}
