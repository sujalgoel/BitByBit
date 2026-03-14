'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'

interface Milestone {
  id: string
  title: string
  description: string
  payoutAmount: number
  dueDate: string | null
  order: number
}

interface Project {
  id: string
  title: string
  description: string
  totalBudget: number
  createdAt: string
  status: string
  employer: { name: string }
  milestones: Milestone[]
  applications: { freelancerId: string }[]
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

export function JobDetailClient({ projectId }: { projectId: string }) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState(false)
  const [applying, setApplying] = useState(false)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/marketplace/${projectId}`)
      .then(r => {
        if (r.status === 404) { setNotFound(true); setLoading(false); return null }
        return r.json()
      })
      .then(data => {
        if (!data) return
        setProject(data)
        setLoading(false)
      })
  }, [projectId])

  async function handleApply() {
    setApplying(true)
    await fetch(`/api/projects/${projectId}/apply`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    })
    setApplied(true)
    setApplying(false)
  }

  if (loading) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="max-w-3xl mx-auto px-6 py-10 space-y-6">
          <div className="h-4 bg-muted/40 rounded w-1/4 animate-pulse" />
          <div className="h-8 bg-muted/40 rounded w-2/3 animate-pulse" />
          <div className="h-24 bg-muted/40 rounded animate-pulse" />
        </main>
      </div>
    )
  }

  if (notFound || !project) {
    return (
      <div className="min-h-screen">
        <AppHeader />
        <main className="max-w-3xl mx-auto px-6 py-10 text-center">
          <div className="text-4xl mb-3">🔍</div>
          <p className="font-semibold">Project not found or no longer available.</p>
          <Link href="/freelancer/marketplace" className="text-sm text-primary hover:underline mt-3 inline-block">
            ← Back to Marketplace
          </Link>
        </main>
      </div>
    )
  }

  const totalMilestonePayout = project.milestones.reduce((s, m) => s + m.payoutAmount, 0)

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-3xl mx-auto px-6 py-10 space-y-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Link href="/freelancer/marketplace" className="hover:text-foreground transition-colors">Marketplace</Link>
          <span>/</span>
          <span className="text-foreground truncate max-w-xs">{project.title}</span>
        </div>

        {/* Header */}
        <div className="space-y-3">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-mono text-muted-foreground">Posted by {project.employer.name}</span>
            <span className="text-muted-foreground/30">·</span>
            <span className="text-xs font-mono text-muted-foreground">{timeAgo(project.createdAt)}</span>
          </div>
          <h1 className="text-3xl font-black leading-tight">{project.title}</h1>

          {/* Budget row */}
          <div className="flex items-center gap-4 flex-wrap pt-1">
            <div className="bg-card border border-border/40 rounded-xl px-4 py-2.5">
              <div className="text-2xl font-black font-mono text-primary">${project.totalBudget.toLocaleString()}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Total Budget</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl px-4 py-2.5">
              <div className="text-2xl font-black font-mono">{project.milestones.length}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Milestones</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl px-4 py-2.5">
              <div className="text-2xl font-black font-mono">{project.applications.length}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Applicants</div>
            </div>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-2">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Project Brief</p>
          <div className="bg-card border border-border/40 rounded-xl p-5">
            <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-line">{project.description}</p>
          </div>
        </div>

        {/* Milestones */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Milestones</p>
            <span className="text-xs font-mono text-muted-foreground">${totalMilestonePayout.toLocaleString()} total payout</span>
          </div>
          <div className="space-y-2">
            {project.milestones.map((m) => (
              <div key={m.id} className="bg-card border border-border/40 rounded-xl p-4 flex items-start gap-4">
                <div className="w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-black flex items-center justify-center shrink-0 mt-0.5">
                  {m.order}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-bold text-sm">{m.title}</p>
                    <span className="text-sm font-black font-mono text-primary shrink-0">${m.payoutAmount.toLocaleString()}</span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{m.description}</p>
                  {m.dueDate && (
                    <p className="text-xs font-mono text-muted-foreground/60 mt-1.5">
                      Due {new Date(m.dueDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                    </p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Apply */}
        <div className="bg-card border border-border/40 rounded-xl p-5 flex items-center justify-between gap-4">
          <div>
            <p className="font-bold">Interested in this project?</p>
            <p className="text-sm text-muted-foreground mt-0.5">
              Apply now — the employer will review your profile and PFI score.
            </p>
          </div>
          <button
            onClick={handleApply}
            disabled={applied || applying}
            className={`h-10 px-6 rounded-xl text-sm font-bold transition-all shrink-0 ${
              applied
                ? 'bg-primary/10 text-primary border border-primary/30 cursor-default'
                : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105'
            }`}
          >
            {applied ? '✓ Applied' : applying ? 'Applying...' : 'Apply Now'}
          </button>
        </div>
      </main>
    </div>
  )
}
