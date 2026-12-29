import { TrendingDown, TrendingUp, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/format"

export interface Kpi {
  label: string
  value: string
  current: number
  previous: number
  icon: LucideIcon
  /** When true, a decrease is an improvement (e.g. MTTR, alert volume). */
  lowerIsBetter: boolean
  hint: string
  accent?: string
}

function Trend({ current, previous, lowerIsBetter, comparison }: { current: number; previous: number; lowerIsBetter: boolean; comparison: string }) {
  const delta = previous === 0 ? 0 : ((current - previous) / previous) * 100
  const up = delta > 0
  const flat = Math.abs(delta) < 0.5
  const good = flat ? null : lowerIsBetter ? !up : up
  const Icon = up ? TrendingUp : TrendingDown

  return (
    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-xs">
      <span
        className={cn(
          "inline-flex items-center gap-1 font-mono font-medium",
          good === null && "text-muted-foreground",
          good === true && "text-resolved",
          good === false && "text-critical",
        )}
      >
        {!flat && <Icon className="size-3.5" aria-hidden="true" />}
        {flat ? "0%" : `${up ? "+" : ""}${delta.toFixed(1)}%`}
      </span>
      <span className="text-muted-foreground">{comparison}</span>
    </span>
  )
}

export function KpiCards({ items, comparison }: { items: Kpi[]; comparison: string }) {
  return (
    <section aria-label="Indicadores clave" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
      {items.map((kpi) => (
        <article key={kpi.label} className="flex min-w-0 flex-col gap-2 rounded-lg border border-border bg-card p-3 sm:gap-3 sm:p-4">
          <div className="flex items-start justify-between gap-2">
            <h2 className="text-xs leading-snug text-pretty text-muted-foreground sm:text-sm">{kpi.label}</h2>
            <kpi.icon className={cn("size-4 shrink-0", kpi.accent ?? "text-muted-foreground")} aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl font-semibold tracking-tight sm:text-3xl">{kpi.value}</p>
          <div className="flex flex-col gap-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:gap-2">
            <Trend current={kpi.current} previous={kpi.previous} lowerIsBetter={kpi.lowerIsBetter} comparison={comparison} />
            <span className="text-xs text-muted-foreground">{kpi.hint}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
