"use client"

import { useState } from "react"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts"
import { SEVERITY_META, type ActivityPoint, type Severity } from "@/lib/mock-data"
import { cn, formatNumber } from "@/lib/format"

const STACK_ORDER: Severity[] = ["low", "medium", "high", "critical"]
const LEGEND_ORDER: Severity[] = ["critical", "high", "medium", "low"]

const COLOR_VAR: Record<Severity, string> = {
  critical: "var(--critical)",
  high: "var(--high)",
  medium: "var(--medium)",
  low: "var(--low)",
}

const DOT_CLASS: Record<Severity, string> = {
  critical: "bg-critical",
  high: "bg-high",
  medium: "bg-medium",
  low: "bg-low",
}

interface TooltipItem {
  dataKey?: string | number
  value?: number | string
}

function ChartTooltip({ active, payload, label }: { active?: boolean; payload?: TooltipItem[]; label?: string | number }) {
  if (!active || !payload?.length) return null
  const byKey = new Map(payload.map((p) => [String(p.dataKey), Number(p.value ?? 0)]))
  const total = [...byKey.values()].reduce((a, b) => a + b, 0)

  return (
    <div className="min-w-44 rounded-md border border-border bg-background/95 p-3 text-xs shadow-xl backdrop-blur">
      <div className="mb-2 flex items-center justify-between gap-4">
        <span className="font-mono text-muted-foreground">{label}</span>
        <span className="font-mono font-semibold">{formatNumber(total)}</span>
      </div>
      <ul className="flex flex-col gap-1.5">
        {LEGEND_ORDER.filter((s) => byKey.has(s)).map((s) => (
          <li key={s} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-2 text-muted-foreground">
              <span className={cn("size-2 rounded-sm", DOT_CLASS[s])} aria-hidden="true" />
              {SEVERITY_META[s].label}
            </span>
            <span className="font-mono text-foreground">{formatNumber(byKey.get(s) ?? 0)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface ActivityChartProps {
  data: ActivityPoint[]
  rangeLabel: string
  granularity: string
}

export function ActivityChart({ data, rangeLabel, granularity }: ActivityChartProps) {
  const [hidden, setHidden] = useState<Set<Severity>>(new Set())
  const [measured, setMeasured] = useState(false)

  const totals = LEGEND_ORDER.reduce(
    (acc, s) => ({ ...acc, [s]: data.reduce((sum, p) => sum + p[s], 0) }),
    {} as Record<Severity, number>,
  )

  const toggle = (s: Severity) =>
    setHidden((prev) => {
      const next = new Set(prev)
      if (next.has(s)) next.delete(s)
      else next.add(s)
      return next
    })

  return (
    <section aria-labelledby="activity-title" className="rounded-lg border border-border bg-card">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-4">
        <div className="flex flex-col gap-1">
          <h2 id="activity-title" className="text-sm font-medium">
            Actividad de eventos por severidad
          </h2>
          <p className="text-xs text-muted-foreground">
            {rangeLabel} · agregación {granularity}
          </p>
        </div>
        <ul className="flex flex-wrap items-center gap-2" aria-label="Filtrar series">
          {LEGEND_ORDER.map((s) => {
            const off = hidden.has(s)
            return (
              <li key={s}>
                <button
                  type="button"
                  aria-pressed={!off}
                  onClick={() => toggle(s)}
                  className={cn(
                    "flex items-center gap-2 rounded-md border border-border px-2.5 py-1 text-xs transition-opacity hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring",
                    off && "opacity-40",
                  )}
                >
                  <span className={cn("size-2 rounded-sm", DOT_CLASS[s])} aria-hidden="true" />
                  <span className="text-muted-foreground">{SEVERITY_META[s].label}</span>
                  <span className="font-mono text-foreground">{formatNumber(totals[s])}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      <div className="relative h-72 px-2 py-4 md:h-80">
        {!measured && (
          <div
            role="status"
            aria-label="Cargando gráfico"
            className="absolute inset-x-2 inset-y-4 animate-pulse rounded-md bg-muted/40"
          />
        )}
        <ResponsiveContainer
          width="100%"
          height="100%"
          onResize={(width, height) => setMeasured(width > 0 && height > 0)}
        >
          <AreaChart data={data} margin={{ top: 4, right: 28, left: -12, bottom: 0 }}>
            <defs>
              {STACK_ORDER.map((s) => (
                <linearGradient key={s} id={`fill-${s}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLOR_VAR[s]} stopOpacity={0.45} />
                  <stop offset="100%" stopColor={COLOR_VAR[s]} stopOpacity={0.05} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="label"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={24}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11, fontFamily: "var(--font-geist-mono)" }}
            />
            <YAxis
              tickLine={false}
              axisLine={false}
              width={44}
              tick={{ fill: "var(--muted-foreground)", fontSize: 11, fontFamily: "var(--font-geist-mono)" }}
            />
            <Tooltip content={<ChartTooltip />} cursor={{ stroke: "var(--ring)", strokeDasharray: "3 3" }} />
            {STACK_ORDER.filter((s) => !hidden.has(s)).map((s) => (
              <Area
                key={s}
                type="monotone"
                dataKey={s}
                name={SEVERITY_META[s].label}
                stackId="severity"
                stroke={COLOR_VAR[s]}
                strokeWidth={1.5}
                fill={`url(#fill-${s})`}
                isAnimationActive={false}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  )
}
