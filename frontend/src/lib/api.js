const envBaseUrl = import.meta.env.VITE_API_BASE_URL

export const apiBaseUrl =
  typeof envBaseUrl === "string" && envBaseUrl.trim().length > 0
    ? envBaseUrl.trim()
    : "/api"

export const queryEndpoint = `${apiBaseUrl}/v1`

function extractCorrelationId(payload, headers) {
  const headerId = headers?.get?.("x-correlation-id")
  if (typeof headerId === "string" && headerId.trim().length > 0) {
    return headerId.trim()
  }
  if (
    payload &&
    typeof payload.correlation_id === "string" &&
    payload.correlation_id.trim().length > 0
  ) {
    return payload.correlation_id.trim()
  }
  return null
}

export async function submitAssistQuery({ question, topK = 5, signal }) {
  const response = await fetch(`${queryEndpoint}/assist/query`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      question,
      top_k: topK,
    }),
    signal,
  })

  if (!response.ok) {
    let detail = "The assistant could not complete the request."
    let correlationId = response.headers?.get?.("x-correlation-id") ?? null
    try {
      const payload = await response.json()
      if (typeof payload?.detail === "string" && payload.detail.trim()) {
        detail = payload.detail
      }
      correlationId = extractCorrelationId(payload, response.headers) ?? correlationId
    } catch {
      // Keep the fallback when the body is not JSON.
    }
    const error = new Error(detail)
    error.correlationId = correlationId
    error.status = response.status
    throw error
  }

  const payload = await response.json()
  if (payload && typeof payload === "object") {
    payload.correlation_id = extractCorrelationId(payload, response.headers)
  }
  return payload
}
