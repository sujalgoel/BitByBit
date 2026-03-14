'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'

interface Project {
  id: string
  title: string
  description: string
  totalBudget: number
  createdAt: string
  employer: { name: string }
  milestones: { payoutAmount: number }[]
  applications: { freelancerId: string }[]
}

export default function MarketplacePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [applied, setApplied] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/marketplace')
      .then((r) => r.json())
      .then((data) => {
        setProjects(data)
        setLoading(false)
      })
  }, [])

  async function apply(projectId: string) {
    setApplied((prev) => ({ ...prev, [projectId]: true }))
    await fetch(`/api/projects/${projectId}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
  }

  return (
    <div className="min-h-screen">
      <AppHeader />
      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-1">
              <Link href="/freelancer" className="hover:text-foreground transition-colors">Dashboard</Link>
              <span>/</span>
              <span className="text-foreground">Marketplace</span>
            </div>
            <h1 className="text-3xl font-black">Open Projects</h1>
            <p className="text-muted-foreground text-sm mt-1">Browse available projects and apply to work on them.</p>
          </div>
        </div>

        {loading ? (
          <div className="text-sm text-muted-foreground font-mono">Loading projects...</div>
        ) : projects.length === 0 ? (
          <div className="bg-card border border-border/40 rounded-xl p-10 text-center">
            <div className="text-3xl mb-3">🎉</div>
            <p className="font-semibold">No open projects right now.</p>
            <p className="text-sm text-muted-foreground mt-1">Check back soon — new projects appear as employers post them.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => {
              const hasApplied = applied[p.id] || false
              return (
                <div key={p.id} className="bg-card border border-border/40 rounded-xl p-6 flex flex-col md:flex-row md:items-start gap-5">
                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-muted-foreground">by {p.employer.name}</span>
                      <span className="text-xs font-mono text-muted-foreground">·</span>
                      <span className="text-xs font-mono text-muted-foreground">{p.milestones.length} milestones</span>
                      <span className="text-xs font-mono text-muted-foreground">·</span>
                      <span className="text-xs font-mono text-muted-foreground">{p.applications.length} applicant{p.applications.length !== 1 ? 's' : ''}</span>
                    </div>
                    <h2 className="font-black text-lg leading-tight">{p.title}</h2>
                    <p className="text-sm text-muted-foreground line-clamp-2">{p.description}</p>
                  </div>
                  <div className="flex md:flex-col items-center md:items-end gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-2xl font-black font-mono text-primary">${p.totalBudget.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">Budget</div>
                    </div>
                    <button
                      onClick={() => apply(p.id)}
                      disabled={hasApplied}
                      className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-all whitespace-nowrap"
                    >
                      {hasApplied ? 'Applied ✓' : 'Apply Now'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
