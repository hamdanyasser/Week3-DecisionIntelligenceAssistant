// Shared framer-motion variants. Keeping everything in one place so
// the choreography stays consistent across sections and so the import
// list in each component stays tiny.

export const EASE_OUT_QUINT = [0.22, 1, 0.36, 1]

export const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.52, ease: EASE_OUT_QUINT },
  },
}

export const fadeUpDelayed = (delay = 0) => ({
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.52, ease: EASE_OUT_QUINT, delay },
  },
})

export const staggerParent = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08, delayChildren: 0.04 },
  },
}

export const staggerItem = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.48, ease: EASE_OUT_QUINT },
  },
}

export const popIn = {
  hidden: { opacity: 0, scale: 0.96 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.36, ease: EASE_OUT_QUINT },
  },
}

export const slideInRight = {
  hidden: { x: "100%", opacity: 0 },
  visible: {
    x: 0,
    opacity: 1,
    transition: { duration: 0.44, ease: EASE_OUT_QUINT },
  },
  exit: {
    x: "100%",
    opacity: 0,
    transition: { duration: 0.3, ease: EASE_OUT_QUINT },
  },
}
