import { Badge } from '@/components/ui/badge'

const statusConfig: Record<string, { dot: string; badge: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
  PENDING:   { dot: 'bg-muted-foreground', badge: 'secondary', label: 'PENDING' },
  SUBMITTED: { dot: 'bg-primary',          badge: 'outline',   label: 'SUBMITTED' },
  APPROVED:  { dot: 'bg-accent-foreground', badge: 'default',  label: 'APPROVED' },
  REJECTED:  { dot: 'bg-destructive',       badge: 'destructive', label: 'REJECTED' },
}

export function MilestoneCard({
  milestone,
}: {
  milestone: {
    id: string
    title: string
    description: string
    status: string
    payoutAmount: number
    paidAmount?: number | null
    order: number
    dueDate: Date | string
    submissions?: {
      qaVerdict?: string | null
      qaReasoning?: string | null
      qaScore?: number | null
      deliverableUrl?: string | null
      deliverableType?: string | null
    }[]
  }
}) {
  const lastSubmission = milestone.submissions?.[0]
  const cfg = statusConfig[milestone.status] ?? statusConfig.PENDING

  return (
    <div className={`bg-card border border-border/40 rounded-xl p-5 border-l-2 ${
      milestone.status === 'APPROVED' ? 'border-l-primary' :
      milestone.status === 'SUBMITTED' ? 'border-l-muted-foreground' :
      milestone.status === 'REJECTED' ? 'border-l-destructive' :
      'border-l-border'
    }`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-xs font-mono text-muted-foreground/60">#{milestone.order.toString().padStart(2, '0')}</span>
            <h3 className="font-bold truncate">{milestone.title}</h3>
          </div>
          <p className="text-sm text-muted-foreground leading-relaxed">{milestone.description}</p>
        </div>
        <div className="shrink-0 text-right">
          <div className="font-mono font-bold">${milestone.payoutAmount}</div>
          {milestone.paidAmount != null && (
            <div className="text-xs font-mono text-primary mt-0.5">✓ ${milestone.paidAmount.toFixed(2)}</div>
          )}
        </div>
      </div>

      <div className="flex items-center justify-between mt-3">
        <div className="flex items-center gap-2">
          <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`} />
          <span className="text-xs font-mono text-muted-foreground">{cfg.label}</span>
        </div>
        <span className="text-xs font-mono text-muted-foreground/60">
          Due {new Date(milestone.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
        </span>
      </div>

      {lastSubmission?.deliverableUrl && (
        <div className="mt-3 flex items-center gap-2">
          <span className="text-xs font-mono text-muted-foreground uppercase tracking-wider">
            {lastSubmission.deliverableType ?? 'Work'}:
          </span>
          <a
            href={lastSubmission.deliverableUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-primary hover:underline truncate max-w-xs"
          >
            {lastSubmission.deliverableUrl}
          </a>
        </div>
      )}

      {lastSubmission?.qaVerdict && (
        <div className={`mt-3 rounded-lg p-3 text-xs border ${
          lastSubmission.qaVerdict === 'FULL'
            ? 'bg-primary/10 border-primary/20 text-foreground'
            : lastSubmission.qaVerdict === 'PARTIAL'
              ? 'bg-muted/50 border-border/40 text-muted-foreground'
              : 'bg-destructive/10 border-destructive/20 text-destructive'
        }`}>
          <div className="flex items-center gap-2 mb-1">
            <span className="font-mono font-bold">AI VERDICT: {lastSubmission.qaVerdict}</span>
            {lastSubmission.qaScore != null && (
              <span className="font-mono opacity-70">{lastSubmission.qaScore}/100</span>
            )}
          </div>
          {lastSubmission.qaReasoning && (
            <p className="opacity-70 leading-relaxed">{lastSubmission.qaReasoning}</p>
          )}
        </div>
      )}
    </div>
  )
}
