// Ambient background. Three static layers, all pointer-events-none:
//   1. Lattice grid (subtle)
//   2. Vignette (focuses the eye)
//   3. Grain (breaks up flat color)
//
// None animate, so reduced-motion is a no-op.

export function BackgroundFX() {
  return (
    <>
      <div className="shell-lattice" aria-hidden />
      <div className="shell-vignette" aria-hidden />
      <div className="shell-grain" aria-hidden />
    </>
  )
}
