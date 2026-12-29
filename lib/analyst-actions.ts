import { useSyncExternalStore } from "react"
import type { Alert, AlertStatus, TimelineEntry } from "./mock-data"

export interface AnalystActions {
  statuses: Record<string, AlertStatus>
  timeline: Record<string, TimelineEntry[]>
  blockedIps: string[]
}

const STORAGE_KEY = "soc-lite:analyst-actions:v1"
const STATUSES: readonly AlertStatus[] = ["open", "investigating", "mitigated"]
const EMPTY: AnalystActions = { statuses: {}, timeline: {}, blockedIps: [] }

const listeners = new Set<() => void>()
let cachedRaw: string | null = null
let cached: AnalystActions = EMPTY

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}

function isTimelineEntry(value: unknown): value is TimelineEntry {
  return (
    isRecord(value) &&
    typeof value.timestamp === "number" &&
    Number.isFinite(value.timestamp) &&
    typeof value.label === "string" &&
    typeof value.actor === "string"
  )
}

// Storage is user-editable, so keep only well-formed values instead of trusting the shape.
function parse(raw: string | null): AnalystActions {
  if (!raw) return EMPTY
  try {
    const data: unknown = JSON.parse(raw)
    if (!isRecord(data)) return EMPTY

    const statuses: Record<string, AlertStatus> = {}
    if (isRecord(data.statuses)) {
      for (const [id, status] of Object.entries(data.statuses)) {
        if (STATUSES.includes(status as AlertStatus)) statuses[id] = status as AlertStatus
      }
    }

    const timeline: Record<string, TimelineEntry[]> = {}
    if (isRecord(data.timeline)) {
      for (const [id, entries] of Object.entries(data.timeline)) {
        if (Array.isArray(entries)) timeline[id] = entries.filter(isTimelineEntry)
      }
    }

    const blockedIps = Array.isArray(data.blockedIps)
      ? data.blockedIps.filter((ip): ip is string => typeof ip === "string")
      : []

    return { statuses, timeline, blockedIps }
  } catch {
    return EMPTY
  }
}

function readRaw(): string | null {
  try {
    return window.localStorage.getItem(STORAGE_KEY)
  } catch {
    return cachedRaw
  }
}

function getSnapshot(): AnalystActions {
  const raw = readRaw()
  if (raw !== cachedRaw) {
    cachedRaw = raw
    cached = parse(raw)
  }
  return cached
}

function getServerSnapshot(): AnalystActions {
  return EMPTY
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    listeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

export function updateAnalystActions(updater: (prev: AnalystActions) => AnalystActions) {
  const next = updater(getSnapshot())
  const raw = JSON.stringify(next)
  cachedRaw = raw
  cached = next
  try {
    window.localStorage.setItem(STORAGE_KEY, raw)
  } catch {
    // Storage full or unavailable (e.g. private mode): keep the in-memory state for this session.
  }
  listeners.forEach((listener) => listener())
}

export function useAnalystActions(): AnalystActions {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
}

export function applyAnalystActions(alerts: Alert[], actions: AnalystActions): Alert[] {
  return alerts.map((alert) => {
    const status = actions.statuses[alert.id]
    const added = actions.timeline[alert.id]
    if (!status && !added?.length) return alert
    return {
      ...alert,
      status: status ?? alert.status,
      timeline: added?.length ? [...alert.timeline, ...added] : alert.timeline,
    }
  })
}
