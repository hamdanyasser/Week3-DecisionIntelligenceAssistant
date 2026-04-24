export function formatLatency(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—"
  }
  if (value < 1000) {
    return `${value.toFixed(value >= 100 ? 0 : 1)} ms`
  }
  if (value < 60_000) {
    return `${(value / 1000).toFixed(2)} s`
  }
  const minutes = Math.floor(value / 60_000)
  const seconds = Math.round((value % 60_000) / 1000)
  return `${minutes}m ${seconds}s`
}

export function formatCost(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—"
  }
  const n = Number(value)
  if (n === 0) {
    return "$0.00"
  }
  if (n < 0.0001) {
    return `$${n.toExponential(2)}`
  }
  if (n < 0.01) {
    return `$${n.toFixed(4)}`
  }
  return `$${n.toFixed(2)}`
}

export function formatUsd(value) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) {
    return "—"
  }
  const n = Number(value)
  if (n === 0) {
    return "$0"
  }
  if (n < 1) {
    return `$${n.toFixed(2)}`
  }
  return `$${n.toFixed(2)}`
}

export function formatConfidence(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—"
  }
  return `${(value * 100).toFixed(1)}%`
}

export function formatAccuracy(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—"
  }
  return `${(value * 100).toFixed(1)}%`
}

export function formatDistance(value) {
  if (typeof value !== "number" || Number.isNaN(value)) {
    return "—"
  }
  return value.toFixed(3)
}

export function formatResponseTime(minutes) {
  if (typeof minutes !== "number" || Number.isNaN(minutes)) {
    return "—"
  }
  if (minutes < 1) {
    return "<1 min"
  }
  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }
  const hours = minutes / 60
  if (hours < 24) {
    return `${hours.toFixed(1)} hr`
  }
  return `${(hours / 24).toFixed(1)} d`
}

export function statusLabel(status) {
  switch (status) {
    case "ok":
      return "Ready"
    case "unavailable":
      return "Unavailable"
    case "error":
      return "Error"
    case "malformed":
      return "Malformed"
    default:
      return "Pending"
  }
}

export function statusTone(status) {
  switch (status) {
    case "ok":
      return "strong"
    case "unavailable":
      return "weak"
    case "error":
    case "malformed":
      return "alert"
    default:
      return "neutral"
  }
}
