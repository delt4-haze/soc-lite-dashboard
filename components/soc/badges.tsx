import { CheckCircle2, CircleDot, ScanSearch } from "lucide-react"
import { SEVERITY_META, STATUS_META, type AlertStatus, type Severity } from "@/lib/mock-data"
import { cn } from "@/lib/format"

export const SEVERITY_STYLES: Record<Severity, { badge: string; dot: string; text: string }> = {
  critical: { badge: "bg-critical/10 text-critical border-critical/30", dot: "bg-critical", text: "text-critical" },
  high: { badge: "bg-high/10 text-high border-high/30", dot: "bg-high", text: "text-high" },
  medium: { badge: "bg-medium/10 text-medium border-medium/30", dot: "bg-medium", text: "text-medium" },
  low: { badge: "bg-low/10 text-low border-low/30", dot: "bg-low", text: "text-low" },
}

export function SeverityBadge({ severity, className }: { severity: Severity; className?: string }) {
  const s = SEVERITY_STYLES[severity]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        s.badge,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", s.dot)} aria-hidden="true" />
      {SEVERITY_META[severity].label}
    </span>
  )
}

const STATUS_STYLES: Record<AlertStatus, { className: string; Icon: typeof CircleDot }> = {
  open: { className: "text-foreground border-border bg-muted/60", Icon: CircleDot },
  investigating: { className: "text-low border-low/30 bg-low/10", Icon: ScanSearch },
  mitigated: { className: "text-resolved border-resolved/30 bg-resolved/10", Icon: CheckCircle2 },
}

export function StatusBadge({ status }: { status: AlertStatus }) {
  const { className, Icon } = STATUS_STYLES[status]
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded border px-2 py-0.5 text-xs font-medium whitespace-nowrap",
        className,
      )}
    >
      <Icon className="size-3.5" aria-hidden="true" />
      {STATUS_META[status].label}
    </span>
  )
}
