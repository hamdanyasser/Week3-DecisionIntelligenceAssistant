// Editorial paper background — a single rule at the top of the canvas
// and a very faint grain overlay. No lattice, no vignette. White theme
// gets its drama from type, not from ambient FX.

export function BackgroundFX() {
  return (
    <>
      <div className="paper-rule" aria-hidden />
      <div className="paper-grain" aria-hidden />
    </>
  )
}
