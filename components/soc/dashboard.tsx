"use client"

import { useCallback, useMemo, useState } from "react"
import { Ban, Bell, Siren, Timer } from "lucide-react"
import {
  BASE_BLOCKED_IPS,
  MTTR_MINUTES,
  PREVIOUS_CRITICAL_OPEN,
  RANGE_LABEL,
  RANGE_MS,
  REFERENCE_NOW,
  generateActivity,
  initialAlerts,
  sumActivity,
  type AlertStatus,
  type TimeRange,
  type TimelineEntry,
} from "@/lib/mock-data"
import {
  applyAnalystActions,
  latestActionTimestamp,
  nextActionTimestamp,
  simulatedNow,
  updateAnalystActions,
  useAnalystActions,
} from "@/lib/analyst-actions"
import { formatNumber } from "@/lib/format"
import { Header } from "./header"
import { KpiCards, type Kpi } from "./kpi-cards"
import { ActivityChart } from "./activity-chart"
import { AlertsTable, type SeverityFilter, type StatusFilter } from "./alerts-table"
import { AlertDrawer } from "./alert-drawer"

const GRANULARITY: Record<TimeRange, string> = { "24h": "por hora", "7d": "cada 6 h", "30d": "diaria" }
const COMPARISON: Record<TimeRange, string> = { "24h": "vs ayer", "7d": "vs semana ant.", "30d": "vs mes ant." }
const ANALYST = "a.morales"

export function Dashboard() {
  const [range, setRange] = useState<TimeRange>("24h")
  const [seed, setSeed] = useState(0)
  const [refreshing, setRefreshing] = useState(false)
  const [lastUpdated, setLastUpdated] = useState(REFERENCE_NOW)

  const actions = useAnalystActions()
  const alerts = useMemo(() => applyAnalystActions(initialAlerts, actions), [actions])
  const blockedIps = useMemo(() => new Set(actions.blockedIps), [actions])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  const [search, setSearch] = useState("")
  const [severity, setSeverity] = useState<SeverityFilter>("all")
  const [status, setStatus] = useState<StatusFilter>("all")

  const activity = useMemo(() => generateActivity(range, seed), [range, seed])
  const previousActivity = useMemo(() => generateActivity(range, seed + 1000), [range, seed])

  const alertsInRange = useMemo(
    () => alerts.filter((a) => a.timestamp >= REFERENCE_NOW - RANGE_MS[range]),
    [alerts, range],
  )

  const visibleAlerts = useMemo(() => {
    const q = search.trim().toLowerCase()
    return alertsInRange
      .filter((a) => severity === "all" || a.severity === severity)
      .filter((a) => status === "all" || a.status === status)
      .filter(
        (a) =>
          q === "" ||
          a.sourceIp.includes(q) ||
          a.host.toLowerCase().includes(q) ||
          a.rule.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q),
      )
      .sort((a, b) => b.timestamp - a.timestamp)
  }, [alertsInRange, search, severity, status])

  const kpis: Kpi[] = useMemo(() => {
    const total = sumActivity(activity)
    const prevTotal = Math.round(sumActivity(previousActivity) * 1.08)
    const criticalOpen = alertsInRange.filter((a) => a.severity === "critical" && a.status !== "mitigated").length
    const blocked = BASE_BLOCKED_IPS.current + blockedIps.size
    const mttr = MTTR_MINUTES[range]

    return [
      {
        label: `Total de alertas (${range})`,
        value: formatNumber(total),
        current: total,
        previous: prevTotal,
        icon: Bell,
        lowerIsBetter: true,
        hint: "eventos SIEM",
      },
      {
        label: "Alertas críticas abiertas",
        value: String(criticalOpen),
        current: criticalOpen,
        previous: PREVIOUS_CRITICAL_OPEN,
        icon: Siren,
        lowerIsBetter: true,
        hint: "sin mitigar",
        accent: criticalOpen > 0 ? "text-critical" : "text-resolved",
      },
      {
        label: "IPs bloqueadas",
        value: formatNumber(blocked),
        current: blocked,
        previous: BASE_BLOCKED_IPS.previous,
        icon: Ban,
        lowerIsBetter: false,
        hint: blockedIps.size > 0 ? `+${blockedIps.size} desde el panel` : "firewall perimetral",
      },
      {
        label: "Tiempo medio de respuesta",
        value: `${mttr.current} min`,
        current: mttr.current,
        previous: mttr.previous,
        icon: Timer,
        lowerIsBetter: true,
        hint: "MTTR",
      },
    ]
  }, [activity, previousActivity, alertsInRange, blockedIps, range])

  const selectedAlert = alerts.find((a) => a.id === selectedId) ?? null

  const handleRefresh = () => {
    setRefreshing(true)
    window.setTimeout(() => {
      setSeed((s) => s + 1)
      setLastUpdated(simulatedNow())
      setRefreshing(false)
    }, 600)
  }

  const updateStatus = (id: string, next: AlertStatus, label: string) => {
    updateAnalystActions((prev) => {
      const entry: TimelineEntry = { timestamp: nextActionTimestamp(prev), label, actor: ANALYST }
      return {
        ...prev,
        statuses: { ...prev.statuses, [id]: next },
        timeline: { ...prev.timeline, [id]: [...(prev.timeline[id] ?? []), entry] },
      }
    })
  }

  const blockIp = (ip: string) => {
    updateAnalystActions((prev) => {
      if (prev.blockedIps.includes(ip)) return prev
      const entry: TimelineEntry = {
        timestamp: nextActionTimestamp(prev),
        label: `IP ${ip} bloqueada en firewall perimetral (regla deny-any)`,
        actor: ANALYST,
      }
      const timeline = { ...prev.timeline }
      for (const a of initialAlerts) {
        if (a.sourceIp === ip) timeline[a.id] = [...(timeline[a.id] ?? []), entry]
      }
      return { ...prev, blockedIps: [...prev.blockedIps, ip], timeline }
    })
  }

  const unblockIp = (ip: string) => {
    updateAnalystActions((prev) => {
      if (!prev.blockedIps.includes(ip)) return prev
      const entry: TimelineEntry = {
        timestamp: nextActionTimestamp(prev),
        label: `IP ${ip} desbloqueada: regla deny-any retirada del firewall perimetral`,
        actor: ANALYST,
      }
      const timeline = { ...prev.timeline }
      for (const a of initialAlerts) {
        if (a.sourceIp === ip) timeline[a.id] = [...(timeline[a.id] ?? []), entry]
      }
      return { ...prev, blockedIps: prev.blockedIps.filter((blocked) => blocked !== ip), timeline }
    })
  }

  const closeDrawer = useCallback(() => setSelectedId(null), [])

  return (
    <>
      <Header
        range={range}
        onRangeChange={setRange}
        onRefresh={handleRefresh}
        refreshing={refreshing}
        lastUpdated={Math.max(lastUpdated, latestActionTimestamp(actions))}
      />

      <main className="mx-auto flex w-full max-w-[1600px] flex-1 flex-col gap-6 px-4 py-6 md:px-6">
        <h1 className="sr-only">SOC Lite: panel de operaciones de seguridad</h1>
        <KpiCards items={kpis} comparison={COMPARISON[range]} />
        <ActivityChart data={activity} rangeLabel={RANGE_LABEL[range]} granularity={GRANULARITY[range]} />
        <AlertsTable
          alerts={visibleAlerts}
          totalInRange={alertsInRange.length}
          blockedIps={blockedIps}
          selectedId={selectedId}
          search={search}
          onSearchChange={setSearch}
          severity={severity}
          onSeverityChange={setSeverity}
          status={status}
          onStatusChange={setStatus}
          onSelect={setSelectedId}
        />
      </main>

      {selectedAlert && (
        <AlertDrawer
          alert={selectedAlert}
          blocked={blockedIps.has(selectedAlert.sourceIp)}
          onClose={closeDrawer}
          onInvestigate={() => updateStatus(selectedAlert.id, "investigating", "Alerta marcada en investigación")}
          onMitigate={() => updateStatus(selectedAlert.id, "mitigated", "Alerta mitigada por el analista")}
          onReopen={() => updateStatus(selectedAlert.id, "investigating", "Alerta reabierta por el analista")}
          onBlock={() => blockIp(selectedAlert.sourceIp)}
          onUnblock={() => unblockIp(selectedAlert.sourceIp)}
        />
      )}
    </>
  )
}
