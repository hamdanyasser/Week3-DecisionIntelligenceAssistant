import { startTransition, useRef, useState } from "react"

import { AppShell } from "../components/layout/AppShell"
import { Hero } from "../components/hero/Hero"
import { QueryComposer } from "../components/query/QueryComposer"
import { DecisionCockpit } from "../components/results/DecisionCockpit"
import { EmptyState } from "../components/states/EmptyState"
import { ErrorState } from "../components/states/ErrorState"
import { LoadingState } from "../components/states/LoadingState"
import { submitAssistQuery } from "../lib/api"

export function HomePage() {
  const [question, setQuestion] = useState(
    "My account is locked and I cannot sign in to place an order."
  )
  const [topK, setTopK] = useState(5)
  const [result, setResult] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)
  const resultsRef = useRef(null)

  async function handleSubmit(event) {
    if (event?.preventDefault) event.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const payload = await submitAssistQuery({ question, topK })
      startTransition(() => {
        setResult(payload)
      })
      // Give the render a tick, then scroll the cockpit into view.
      window.setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 120)
    } catch (submissionError) {
      setError({
        message:
          submissionError instanceof Error
            ? submissionError.message
            : "The assistant could not complete the request.",
        correlationId: submissionError?.correlationId ?? null,
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AppShell>
      <Hero />

      <QueryComposer
        question={question}
        onQuestionChange={setQuestion}
        topK={topK}
        onTopKChange={setTopK}
        onSubmit={handleSubmit}
        isLoading={isLoading}
      />

      {error ? (
        <ErrorState
          message={error.message}
          correlationId={error.correlationId}
          onRetry={() => handleSubmit()}
        />
      ) : null}

      {isLoading ? <LoadingState question={question} /> : null}

      <div ref={resultsRef}>
        {result && !isLoading ? (
          <DecisionCockpit result={result} />
        ) : !isLoading && !error ? (
          <EmptyState />
        ) : null}
      </div>
    </AppShell>
  )
}
