import { Sparkles } from "lucide-react"

import { BackgroundFX } from "./BackgroundFX"

export function AppShell({ children }) {
  return (
    <main className="app-shell">
      <BackgroundFX />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-6 pb-24 pt-7 md:px-10 md:pt-9 xl:px-14">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[var(--line-copper)] bg-[rgba(184,106,58,0.1)]">
              <Sparkles size={14} strokeWidth={2.2} className="text-[var(--amber-soft)]" aria-hidden />
            </span>
            <div className="leading-tight">
              <p className="mono text-[10px] font-semibold uppercase tracking-[0.34em] text-[var(--text-dim)]">
                Triage Cockpit
              </p>
              <p className="mono text-[10px] text-[var(--text-mute)]">
                v0.3 · support operations
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-4 md:flex">
            <span className="mono text-[10px] uppercase tracking-[0.3em] text-[var(--text-mute)]">
              TWCS · 100k cases · weak labels
            </span>
            <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.28em] text-[var(--sage)]">
              <span className="pulse-sage h-1.5 w-1.5 rounded-full bg-[var(--sage)]" aria-hidden />
              Live demo
            </span>
          </div>
        </header>

        <div className="mt-6">{children}</div>
      </div>
    </main>
  )
}
