'use client'
import { useEffect, useRef, useState } from 'react'

interface LogEntry {
  id: string
  agentType: string
  message: string
  createdAt: string
}

const agentStyle: Record<string, { color: string; label: string }> = {
  ORCHESTRATOR: { color: 'text-primary',        label: 'ORCH' },
  REQUIREMENT:  { color: 'text-accent-foreground', label: 'REQ ' },
  QA:           { color: 'text-destructive',     label: 'QA  ' },
  PFI:          { color: 'text-muted-foreground', label: 'PFI ' },
}

export function AgentFeed({ projectId }: { projectId: string }) {
  const [logs, setLogs] = useState<LogEntry[]>([])
  const bottomRef = useRef<HTMLDivElement>(null)
  const lastCreatedAt = useRef<string | null>(null)

  useEffect(() => {
    const poll = setInterval(async () => {
      const url = `/api/agents/logs/${projectId}${lastCreatedAt.current ? `?after=${lastCreatedAt.current}` : ''}`
      const res = await fetch(url)
      if (!res.ok) return
      const newLogs: LogEntry[] = await res.json()
      if (newLogs.length > 0) {
        setLogs((prev) => [...prev, ...newLogs])
        lastCreatedAt.current = newLogs[newLogs.length - 1].createdAt
      }
    }, 2000)
    return () => clearInterval(poll)
  }, [projectId])

  useEffect(() => {
    if (logs.length > 0) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [logs])

  return (
    <div className="bg-card border border-border/40 rounded-xl overflow-hidden">
      <div className="flex items-center gap-2 px-4 py-2.5 border-b border-border/40 bg-muted/30">
        <div className="flex gap-1.5">
          <div className="w-2.5 h-2.5 rounded-full bg-destructive/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-primary/60" />
          <div className="w-2.5 h-2.5 rounded-full bg-muted-foreground/40" />
        </div>
        <span className="text-xs font-mono text-muted-foreground ml-1">agent-feed · {projectId.slice(0, 8)}</span>
        {logs.length > 0 && (
          <span className="ml-auto flex items-center gap-1.5 text-xs font-mono text-primary">
            <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
            live
          </span>
        )}
      </div>

      <div className="font-mono text-xs h-56 overflow-y-auto p-4 space-y-1.5 bg-background/30">
        {logs.length === 0 ? (
          <div className="flex items-center gap-2 text-muted-foreground/50">
            <span className="animate-pulse">_</span>
            <span>Waiting for agent activity...</span>
          </div>
        ) : (
          logs.map((log) => {
            const style = agentStyle[log.agentType] ?? { color: 'text-muted-foreground', label: log.agentType.slice(0, 4).padEnd(4) }
            const time = new Date(log.createdAt).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
            return (
              <div key={log.id} className="flex gap-3 items-start">
                <span className="text-muted-foreground/40 shrink-0 select-none">{time}</span>
                <span className={`${style.color} shrink-0 font-bold select-none`}>[{style.label}]</span>
                <span className="text-foreground/80 leading-relaxed">{log.message}</span>
              </div>
            )
          })
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  )
}
