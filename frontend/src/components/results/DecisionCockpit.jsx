import { useState } from "react"
import { ScrollText } from "lucide-react"

import { Button } from "../ui/Button"
import { AnswerDuel } from "./AnswerDuel"
import { EvidencePanel } from "./EvidencePanel"
import { ReceiptsDrawer } from "./ReceiptsDrawer"
import { TheMath } from "./TheMath"
import { UrgencyGauges } from "./UrgencyGauges"

// Composes the full decision view. Each child is a self-contained section
// that reads from the backend contract. Receipts live in a drawer so the
// main flow stays visual-first, with the trust story one click away.

export function DecisionCockpit({ result }) {
  const [receiptsOpen, setReceiptsOpen] = useState(false)

  return (
    <div className="mt-10 flex flex-col gap-10">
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
        recommendation={result?.recommendation}
      />

      <div className="flex flex-col items-center gap-3 py-2 text-center">
        <Button
          variant="ghost"
          size="md"
          icon={ScrollText}
          onClick={() => setReceiptsOpen(true)}
        >
          Open the receipts
        </Button>
        <p className="max-w-xl text-xs leading-6 text-[var(--text-muted)]">
          Labeling rule, known leakage, distance threshold, and the verbatim
          system prompt. Everything a reviewer will ask to see.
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
