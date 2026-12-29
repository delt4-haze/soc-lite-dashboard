import { REFERENCE_NOW } from "./mock-data"

const pad = (n: number) => String(n).padStart(2, "0")

export function formatClock(ts: number) {
  const d = new Date(ts)
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())}`
}

export function formatDateTime(ts: number) {
  const d = new Date(ts)
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)} ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`
}

export function formatRelative(ts: number, now = REFERENCE_NOW) {
  const diff = Math.max(0, now - ts)
  const min = Math.round(diff / 60_000)
  if (min < 1) return "ahora"
  if (min < 60) return `hace ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `hace ${h} h`
  return `hace ${Math.floor(h / 24)} d`
}

export function formatNumber(n: number) {
  return n.toLocaleString("es-ES")
}

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ")
}
