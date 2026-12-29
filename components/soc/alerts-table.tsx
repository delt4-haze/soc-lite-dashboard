"use client"

import { ChevronRight, Lock, Search, X } from "lucide-react"
import { RANGE_MS, REFERENCE_NOW, SEVERITY_META, STATUS_META, type Alert, type AlertStatus, type Severity } from "@/lib/mock-data"
import { cn, formatClock, formatDateTime, formatRelative } from "@/lib/format"
import { SeverityBadge, StatusBadge } from "./badges"

export type SeverityFilter = Severity | "all"
export type StatusFilter = AlertStatus | "all"

interface AlertsTableProps {
  alerts: Alert[]
  totalInRange: number
  blockedIps: Set<string>
  selectedId: string | null
  search: string
  onSearchChange: (v: string) => void
  severity: SeverityFilter
  onSeverityChange: (v: SeverityFilter) => void
  status: StatusFilter
  onStatusChange: (v: StatusFilter) => void
  onSelect: (id: string) => void
}

const selectClass =
  "h-9 rounded-md border border-border bg-background px-2.5 text-sm text-foreground focus-visible:outline-2 focus-visible:outline-ring"

export function AlertsTable({
  alerts,
  totalInRange,
  blockedIps,
  selectedId,
  search,
  onSearchChange,
  severity,
  onSeverityChange,
  status,
  onStatusChange,
  onSelect,
}: AlertsTableProps) {
  const hasFilters = search !== "" || severity !== "all" || status !== "all"

  return (
    <section aria-labelledby="alerts-title" className="rounded-lg border border-border bg-card">
      <div className="flex flex-col gap-4 border-b border-border p-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-1">
          <h2 id="alerts-title" className="text-sm font-medium">
            Alertas
          </h2>
          <p className="text-xs text-muted-foreground" aria-live="polite">
            <span className="font-mono text-foreground">{alerts.length}</span> de{" "}
            <span className="font-mono">{totalInRange}</span> alertas en el rango
          </p>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <label className="relative flex items-center">
            <span className="sr-only">Buscar por IP, host o descripción</span>
            <Search className="pointer-events-none absolute left-2.5 size-4 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Buscar IP, host o descripción…"
              className="h-9 w-full rounded-md border border-border bg-background pr-3 pl-8 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring sm:w-72"
            />
          </label>

          <div className="grid grid-cols-1 gap-2 min-[420px]:flex min-[420px]:items-center">
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">Filtrar por severidad</span>
              <select
                value={severity}
                onChange={(e) => onSeverityChange(e.target.value as SeverityFilter)}
                className={cn(selectClass, "w-full")}
              >
                <option value="all">Todas las severidades</option>
                {(Object.keys(SEVERITY_META) as Severity[]).map((s) => (
                  <option key={s} value={s}>
                    {SEVERITY_META[s].label}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex-1 sm:flex-none">
              <span className="sr-only">Filtrar por estado</span>
              <select
                value={status}
                onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
                className={cn(selectClass, "w-full")}
              >
                <option value="all">Todos los estados</option>
                {(Object.keys(STATUS_META) as AlertStatus[]).map((s) => (
                  <option key={s} value={s}>
                    {STATUS_META[s].label}
                  </option>
                ))}
              </select>
            </label>
            {hasFilters && (
              <button
                type="button"
                onClick={() => {
                  onSearchChange("")
                  onSeverityChange("all")
                  onStatusChange("all")
                }}
                className="flex h-9 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
                Limpiar
              </button>
            )}
          </div>
        </div>
      </div>

      <ul className="flex flex-col md:hidden" aria-label="Lista de alertas">
        {alerts.map((a) => {
          const recent = REFERENCE_NOW - RANGE_MS["24h"] <= a.timestamp
          const blocked = blockedIps.has(a.sourceIp)
          return (
            <li key={a.id} className="border-b border-border/60 last:border-0">
              <button
                type="button"
                onClick={() => onSelect(a.id)}
                aria-current={selectedId === a.id ? "true" : undefined}
                aria-label={`Ver detalle de ${a.id}: ${a.rule}`}
                className={cn(
                  "flex w-full min-w-0 flex-col gap-2.5 p-4 text-left transition-colors hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none",
                  selectedId === a.id && "bg-muted/50",
                )}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <SeverityBadge severity={a.severity} />
                    <span className="truncate font-mono text-xs text-muted-foreground">{a.id}</span>
                  </div>
                  <span className="shrink-0 font-mono text-xs text-muted-foreground">
                    {recent ? formatClock(a.timestamp) : formatDateTime(a.timestamp)}
                  </span>
                </div>
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="font-medium text-pretty break-words text-foreground">{a.rule}</span>
                  <span className="line-clamp-2 text-xs leading-relaxed break-words text-muted-foreground">
                    {a.description}
                  </span>
                </div>
                <dl className="grid min-w-0 grid-cols-2 gap-3 text-xs">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-muted-foreground">IP origen</dt>
                    <dd className="flex min-w-0 items-center gap-1.5 font-mono">
                      <span className="truncate">{a.sourceIp}</span>
                      {blocked && <Lock className="size-3 shrink-0 text-critical" aria-label="IP bloqueada" />}
                    </dd>
                  </div>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <dt className="text-muted-foreground">Host</dt>
                    <dd className="truncate font-mono">{a.host}</dd>
                  </div>
                </dl>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge status={a.status} />
                  <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    {formatRelative(a.timestamp)}
                    <ChevronRight className="size-4" aria-hidden="true" />
                  </span>
                </div>
              </button>
            </li>
          )
        })}
        {alerts.length === 0 && (
          <li className="px-4 py-12 text-center text-sm text-muted-foreground">
            Ninguna alerta coincide con los filtros actuales.
          </li>
        )}
      </ul>

      <div className="hidden overflow-x-auto overscroll-x-contain scroll-smooth md:block [-webkit-overflow-scrolling:touch]">
        <table className="w-full min-w-[920px] text-left text-sm">
          <thead className="text-xs text-muted-foreground">
            <tr className="border-b border-border">
              <th scope="col" className="px-4 py-2.5 font-medium">ID</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Severidad</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Evento / Regla</th>
              <th scope="col" className="px-4 py-2.5 font-medium">IP origen</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Host afectado</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Hora (UTC)</th>
              <th scope="col" className="px-4 py-2.5 font-medium">Estado</th>
              <th scope="col" className="w-8 px-2 py-2.5">
                <span className="sr-only">Abrir detalle</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {alerts.map((a) => {
              const recent = REFERENCE_NOW - RANGE_MS["24h"] <= a.timestamp
              const blocked = blockedIps.has(a.sourceIp)
              return (
                <tr
                  key={a.id}
                  tabIndex={0}
                  aria-label={`Ver detalle de ${a.id}: ${a.rule}`}
                  aria-selected={selectedId === a.id}
                  onClick={() => onSelect(a.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault()
                      onSelect(a.id)
                    }
                  }}
                  className={cn(
                    "group cursor-pointer border-b border-border/60 transition-colors last:border-0 hover:bg-muted/40 focus-visible:bg-muted/50 focus-visible:outline-none",
                    selectedId === a.id && "bg-muted/50",
                  )}
                >
                  <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{a.id}</td>
                  <td className="px-4 py-3">
                    <SeverityBadge severity={a.severity} />
                  </td>
                  <td className="max-w-sm px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="truncate font-medium text-foreground">{a.rule}</span>
                      <span className="truncate text-xs text-muted-foreground">{a.description}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs">
                      {a.sourceIp}
                      {blocked && (
                        <Lock className="size-3 text-critical" aria-label="IP bloqueada" />
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-xs">{a.host}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-col gap-0.5">
                      <span className="font-mono text-xs">
                        {recent ? formatClock(a.timestamp) : formatDateTime(a.timestamp)}
                      </span>
                      <span className="text-[11px] text-muted-foreground">{formatRelative(a.timestamp)}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={a.status} />
                  </td>
                  <td className="px-2 py-3 text-muted-foreground">
                    <ChevronRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </td>
                </tr>
              )
            })}
            {alerts.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-12 text-center text-sm text-muted-foreground">
                  Ninguna alerta coincide con los filtros actuales.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}
