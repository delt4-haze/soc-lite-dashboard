"use client"

import { useEffect, useRef } from "react"
import { Ban, CheckCircle2, Globe2, Lock, LockOpen, RotateCcw, ScanSearch, X } from "lucide-react"
import { isInternalIp, type Alert } from "@/lib/mock-data"
import { cn, formatDateTime, formatClock, formatNumber } from "@/lib/format"
import { SEVERITY_STYLES, SeverityBadge, StatusBadge } from "./badges"

interface AlertDrawerProps {
  alert: Alert
  blocked: boolean
  onClose: () => void
  onInvestigate: () => void
  onMitigate: () => void
  onReopen: () => void
  onBlock: () => void
  onUnblock: () => void
}

function Field({ label, children, mono }: { label: string; children: React.ReactNode; mono?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn("text-sm text-foreground break-words", mono && "font-mono")}>{children}</dd>
    </div>
  )
}

export function AlertDrawer({
  alert,
  blocked,
  onClose,
  onInvestigate,
  onMitigate,
  onReopen,
  onBlock,
  onUnblock,
}: AlertDrawerProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null
    closeRef.current?.focus()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose()
    }
    window.addEventListener("keydown", onKey)
    return () => {
      window.removeEventListener("keydown", onKey)
      document.body.style.overflow = prevOverflow
      previouslyFocused?.focus()
    }
  }, [onClose])

  const internal = isInternalIp(alert.sourceIp)
  const canInvestigate = alert.status === "open"
  const sev = SEVERITY_STYLES[alert.severity]

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="animate-fade-in absolute inset-0 bg-background/70 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
        className="animate-drawer-in relative flex h-full w-full flex-col border-l border-border bg-card shadow-2xl sm:max-w-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-border p-5">
          <div className="flex min-w-0 flex-col gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs text-muted-foreground">{alert.id}</span>
              <SeverityBadge severity={alert.severity} />
              <StatusBadge status={alert.status} />
            </div>
            <h2 id="drawer-title" className="text-lg font-semibold text-balance">
              {alert.rule}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground text-pretty">{alert.description}</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            <X className="size-4" aria-hidden="true" />
            <span className="sr-only">Cerrar detalle</span>
          </button>
        </header>

        <div className="flex flex-1 flex-col gap-6 overflow-y-auto p-5">
          <section aria-labelledby="origin-title" className="flex flex-col gap-3">
            <h3 id="origin-title" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Origen
            </h3>
            <div className="flex items-center gap-3 rounded-md border border-border bg-background p-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md border border-border bg-card font-mono text-xs font-semibold">
                {alert.location.countryCode}
              </span>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="flex items-center gap-2 font-mono text-sm">
                  {alert.sourceIp}
                  {blocked && (
                    <span className="inline-flex items-center gap-1 rounded border border-critical/30 bg-critical/10 px-1.5 py-0.5 font-sans text-[11px] text-critical">
                      <Lock className="size-3" aria-hidden="true" />
                      Bloqueada
                    </span>
                  )}
                </span>
                <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Globe2 className="size-3" aria-hidden="true" />
                  {alert.location.city}, {alert.location.country}
                </span>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-4">
              <Field label="ASN / Proveedor">{alert.location.asn}</Field>
              <Field label="Puerto origen" mono>
                {alert.sourcePort || "—"}
              </Field>
              <Field label="Destino" mono>
                {alert.destinationIp}
                {alert.destinationPort ? `:${alert.destinationPort}` : ""}
              </Field>
              <Field label="Protocolo" mono>
                {alert.protocol}
              </Field>
              <Field label="Host afectado" mono>
                {alert.host}
              </Field>
              <Field label="Usuario" mono>
                {alert.user ?? "—"}
              </Field>
            </dl>
          </section>

          <section aria-labelledby="vector-title" className="flex flex-col gap-3">
            <h3 id="vector-title" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Vector de ataque
            </h3>
            <dl className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <Field label="Táctica / Técnica">{alert.vector}</Field>
              </div>
              <Field label="MITRE ATT&CK" mono>
                <span className={sev.text}>{alert.mitre.id}</span>{" "}
                <span className="font-sans text-muted-foreground">{alert.mitre.name}</span>
              </Field>
              <Field label="Regla" mono>
                {alert.ruleId}
              </Field>
              <Field label="Sensor">{alert.sensor}</Field>
              <Field label="Eventos correlacionados" mono>
                {formatNumber(alert.eventCount)}
              </Field>
            </dl>
          </section>

          <section aria-labelledby="evidence-title" className="flex flex-col gap-3">
            <h3 id="evidence-title" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Evidencia
            </h3>
            <Field label="SHA-256" mono>
              <span className="text-xs break-all text-muted-foreground">{alert.hash}</span>
            </Field>
            <div className="flex flex-col gap-1">
              <span className="text-xs text-muted-foreground">Payload (muestra)</span>
              <pre className="max-h-64 overflow-auto rounded-md border border-border bg-background p-3 font-mono text-xs leading-relaxed text-foreground">
                {JSON.stringify(
                  {
                    event_id: alert.id,
                    "@timestamp": new Date(alert.timestamp).toISOString(),
                    src_ip: alert.sourceIp,
                    dst: alert.destinationIp,
                    ...alert.payload,
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          </section>

          <section aria-labelledby="timeline-title" className="flex flex-col gap-3">
            <h3 id="timeline-title" className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
              Línea de tiempo
            </h3>
            <ol className="flex flex-col">
              {alert.timeline.map((entry, i) => {
                const last = i === alert.timeline.length - 1
                return (
                  <li key={`${entry.timestamp}-${i}`} className="flex gap-3">
                    <div className="flex flex-col items-center">
                      <span
                        className={cn(
                          "mt-1.5 size-2 shrink-0 rounded-full",
                          last ? sev.dot : "bg-muted-foreground/60",
                        )}
                        aria-hidden="true"
                      />
                      {!last && <span className="w-px flex-1 bg-border" aria-hidden="true" />}
                    </div>
                    <div className={cn("flex flex-col gap-0.5", !last && "pb-4")}>
                      <span className="text-sm leading-relaxed text-foreground">{entry.label}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">
                        {formatDateTime(entry.timestamp).split(" ")[0]} {formatClock(entry.timestamp)} · {entry.actor}
                      </span>
                    </div>
                  </li>
                )
              })}
            </ol>
          </section>
        </div>

        <footer
          className={cn(
            "grid grid-cols-1 gap-2 border-t border-border bg-card p-4",
            canInvestigate ? "sm:grid-cols-3" : "sm:grid-cols-2",
          )}
        >
          {canInvestigate && (
            <button
              type="button"
              onClick={onInvestigate}
              className="flex items-center justify-center gap-2 rounded-md border border-low/30 bg-low/10 px-3 py-2 text-sm font-medium text-low transition-colors hover:bg-low/20 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ScanSearch className="size-4" aria-hidden="true" />
              Investigar
              <span className="sr-only">: marcar en investigación</span>
            </button>
          )}
          {alert.status === "mitigated" ? (
            <button
              type="button"
              onClick={onReopen}
              className="flex items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <RotateCcw className="size-4" aria-hidden="true" />
              Reabrir alerta
              <span className="sr-only">: deshacer mitigación y volver a investigación</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onMitigate}
              className="flex items-center justify-center gap-2 rounded-md border border-resolved/30 bg-resolved/10 px-3 py-2 text-sm font-medium text-resolved transition-colors hover:bg-resolved/20 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <CheckCircle2 className="size-4" aria-hidden="true" />
              Mitigar alerta
            </button>
          )}
          {blocked ? (
            <button
              type="button"
              onClick={onUnblock}
              className="flex items-center justify-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <LockOpen className="size-4" aria-hidden="true" />
              Desbloquear IP
              <span className="sr-only">: retirar la regla de bloqueo para {alert.sourceIp}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onBlock}
              title={internal ? "IP interna: se aislará en el firewall perimetral" : undefined}
              className="flex items-center justify-center gap-2 rounded-md border border-critical/30 bg-critical/10 px-3 py-2 text-sm font-medium text-critical transition-colors hover:bg-critical/20 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <Ban className="size-4" aria-hidden="true" />
              Bloquear IP
            </button>
          )}
        </footer>
      </aside>
    </div>
  )
}
