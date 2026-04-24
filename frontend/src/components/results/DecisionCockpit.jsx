import { useState } from "react"
import { ScrollText } from "lucide-react"

import { DecisionPath } from "../flow/DecisionPath"
import { AnswerDuel } from "./AnswerDuel"
import { EvidencePanel } from "./EvidencePanel"
import { ReceiptsDrawer } from "./ReceiptsDrawer"
import { TheMath } from "./TheMath"
import { UrgencyGauges } from "./UrgencyGauges"
import { VerdictStamp } from "./VerdictStamp"

/*
 * Composition for the full results view.
 *
 * DecisionPath at the top is the visual spine — five stages lit up so
 * the reviewer understands the pipeline before reading anything. Each
 * section below is a self-contained reading of the same backend payload.
 */

export function DecisionCockpit({ result }) {
  const [receiptsOpen, setReceiptsOpen] = useState(false)

  return (
    <div className="mt-8 flex flex-col gap-8">
      <DecisionPath activeIndex={4} />

      <EvidencePanel retrieval={result?.retrieval} />

      <AnswerDuel
        ragAnswer={result?.rag_answer}
        nonRagAnswer={result?.non_rag_answer}
      />

      <UrgencyGauges
        mlPriority={result?.ml_priority}
        llmPriority={result?.llm_priority}
      />

      <TheMath
        mlPriority={result?.ml_priority}
        llmPriority={result?.llm_priority}
      />

      <VerdictStamp recommendation={result?.recommendation} />

      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <button
          type="button"
          onClick={() => setReceiptsOpen(true)}
          className="inline-flex items-center gap-2 rounded-full border border-[var(--line-strong)] bg-[rgba(255,255,255,0.04)] px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--text-hi)] transition hover:bg-[rgba(255,255,255,0.08)]"
        >
          <ScrollText size={13} strokeWidth={2.2} />
          Open the receipts
        </button>
        <p className="max-w-xl text-[12px] leading-6 text-[var(--text-mute)]">
          Labeling rule, known leakage, distance threshold, and the verbatim system
          prompt. Everything a reviewer will ask to see.
        </p>
      </div>

      <ReceiptsDrawer
        open={receiptsOpen}
        onClose={() => setReceiptsOpen(false)}
        correlationId={result?.correlation_id}
      />
    </div>
  )
}
