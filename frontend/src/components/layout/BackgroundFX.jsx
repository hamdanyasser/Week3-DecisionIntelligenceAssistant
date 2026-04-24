// Ambient background: a subtle grid, a warm aurora glow, and a grain
// overlay. All three are pointer-events-none and respect prefers-reduced-motion
// because they do not animate — they are purely static depth.

export function BackgroundFX() {
  return (
    <>
      <div className="app-shell-grid" aria-hidden />
      <div className="app-shell-aurora" aria-hidden />
      <div className="grain-overlay" aria-hidden />
    </>
  )
}
