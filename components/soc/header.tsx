"use client"

import { RefreshCw, ShieldHalf } from "lucide-react"
import { RANGE_LABEL, type TimeRange } from "@/lib/mock-data"
import { cn, formatClock } from "@/lib/format"

const RANGES: TimeRange[] = ["24h", "7d", "30d"]

interface HeaderProps {
  range: TimeRange
  onRangeChange: (range: TimeRange) => void
  onRefresh: () => void
  refreshing: boolean
  lastUpdated: number
}

export function Header({ range, onRangeChange, onRefresh, refreshing, lastUpdated }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-6">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-md border border-border bg-card">
              <ShieldHalf className="size-4.5 text-foreground" aria-hidden="true" />
            </span>
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-semibold tracking-tight">SOC Lite</span>
              <span className="font-mono text-[11px] text-muted-foreground">tenant: corp-prod</span>
            </div>
          </div>

          <div
            className="hidden items-center gap-2 rounded-full border border-resolved/30 bg-resolved/10 px-2.5 py-1 sm:flex"
            role="status"
          >
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-resolved opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-resolved" />
            </span>
            <span className="text-xs font-medium text-resolved">Live Monitoring</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div
            role="radiogroup"
            aria-label="Rango de tiempo"
            className="flex items-center rounded-md border border-border bg-card p-0.5"
          >
            {RANGES.map((r) => {
              const active = r === range
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => onRangeChange(r)}
                  className={cn(
                    "rounded px-2.5 py-1 text-xs font-medium transition-colors focus-visible:outline-2 focus-visible:outline-ring",
                    active ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {RANGE_LABEL[r]}
                </button>
              )
            })}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-md border border-border bg-card px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring disabled:opacity-60"
          >
            <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} aria-hidden="true" />
            <span className="hidden md:inline">Refrescar</span>
            <span className="sr-only md:hidden">Refrescar datos</span>
            <span className="hidden font-mono text-[11px] text-muted-foreground lg:inline" aria-live="polite">
              {formatClock(lastUpdated)} UTC
            </span>
          </button>
        </div>
      </div>
    </header>
  )
}
