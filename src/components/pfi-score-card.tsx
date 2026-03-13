interface PFIData {
  score: number
  metrics: {
    avgQAScore: number
    deadlineAdherenceRate: number
    completionRate: number
    disputeFreeRate: number
  }
  breakdown: string
  totalMilestones: number
}

function ScoreBar({ label, value, weight }: { label: string; value: number; weight: string }) {
  const pct = Math.round(value * 100)
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-mono">
        <span className="text-muted-foreground">{label}</span>
        <div className="flex items-center gap-2">
          <span className="text-muted-foreground/50">{weight}</span>
          <span className="font-bold w-8 text-right">{pct}%</span>
        </div>
      </div>
      <div className="h-1.5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-primary rounded-full transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  )
}

function getScoreConfig(score: number) {
  if (score >= 900) return { label: 'EXCELLENT', ring: 'text-primary', desc: 'Top performer' }
  if (score >= 750) return { label: 'GOOD', ring: 'text-accent-foreground', desc: 'Above average' }
  if (score >= 600) return { label: 'FAIR', ring: 'text-muted-foreground', desc: 'Room to grow' }
  return { label: 'BUILDING', ring: 'text-destructive', desc: 'Keep completing milestones' }
}

export function PFIScoreCard({ data }: { data: PFIData }) {
  const cfg = getScoreConfig(data.score)

  return (
    <div className="bg-card border border-border/40 rounded-xl overflow-hidden">
      <div className="px-6 py-8 text-center border-b border-border/40 bg-primary/5">
        <p className="text-xs font-mono text-muted-foreground uppercase tracking-[0.2em] mb-4">
          Professional Fidelity Index
        </p>
        <div className={`text-7xl font-black font-mono ${cfg.ring} leading-none`}>{data.score}</div>
        <div className={`text-sm font-bold font-mono mt-2 ${cfg.ring}`}>{cfg.label}</div>
        <div className="text-xs text-muted-foreground mt-1">{cfg.desc} · {data.totalMilestones} milestone(s) evaluated</div>
      </div>

      <div className="p-6 space-y-4">
        <ScoreBar label="QA Score Average"      value={data.metrics.avgQAScore}            weight="×0.4" />
        <ScoreBar label="On-time Delivery"       value={data.metrics.deadlineAdherenceRate}  weight="×0.3" />
        <ScoreBar label="Completion Rate"        value={data.metrics.completionRate}          weight="×0.2" />
        <ScoreBar label="Dispute-free Rate"      value={data.metrics.disputeFreeRate}         weight="×0.1" />
      </div>

      <div className="px-6 pb-5">
        <div className="rounded-lg bg-muted/30 border border-border/30 p-3">
          <p className="text-xs font-mono text-muted-foreground/70 leading-relaxed">{data.breakdown}</p>
        </div>
      </div>
    </div>
  )
}
