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
    <span className="flex items-center gap-1.5 text-xs">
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
    <section aria-label="Indicadores clave" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {items.map((kpi) => (
        <article key={kpi.label} className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm text-muted-foreground">{kpi.label}</h2>
            <kpi.icon className={cn("size-4", kpi.accent ?? "text-muted-foreground")} aria-hidden="true" />
          </div>
          <p className="font-mono text-3xl font-semibold tracking-tight">{kpi.value}</p>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Trend current={kpi.current} previous={kpi.previous} lowerIsBetter={kpi.lowerIsBetter} comparison={comparison} />
            <span className="text-xs text-muted-foreground">{kpi.hint}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
