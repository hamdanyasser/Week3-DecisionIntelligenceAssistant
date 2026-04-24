import { Sparkles } from "lucide-react"

import { BackgroundFX } from "./BackgroundFX"

export function AppShell({ children }) {
  return (
    <main className="app-shell">
      <BackgroundFX />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[1440px] flex-col px-6 pb-20 pt-8 md:px-10 md:pt-10 xl:px-14">
        <header className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-3 text-[var(--text-inverse)]">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/14 bg-white/5">
              <Sparkles size={15} strokeWidth={2.2} aria-hidden />
            </span>
            <div className="leading-tight">
              <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-white/54">
                Triage Cockpit
              </p>
              <p className="mono text-[11px] text-white/42">v0.2 · support operations</p>
            </div>
          </div>

          <div className="hidden items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-white/44 md:flex">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--signal-strong-ink)]" aria-hidden />
            Live demo
          </div>
        </header>

        {children}
      </div>
    </main>
  )
}
