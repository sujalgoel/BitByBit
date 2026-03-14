'use client'
import { useEffect, useState, useMemo } from 'react'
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

const CATEGORY_MAP: { keywords: string[]; label: string; icon: string; color: string }[] = [
  { keywords: ['figma', 'design', 'ui', 'ux', 'prototype', 'wireframe'], label: 'Design', icon: '🎨', color: 'text-purple-400 bg-purple-400/10 border-purple-400/20' },
  { keywords: ['api', 'backend', 'node', 'express', 'database', 'sql', 'rest', 'graphql'], label: 'Backend', icon: '⚙️', color: 'text-blue-400 bg-blue-400/10 border-blue-400/20' },
  { keywords: ['react', 'next', 'frontend', 'vue', 'angular', 'css', 'tailwind', 'html'], label: 'Frontend', icon: '🖥️', color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/20' },
  { keywords: ['chrome', 'extension', 'plugin', 'browser'], label: 'Extension', icon: '🔌', color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/20' },
  { keywords: ['blog', 'article', 'content', 'writing', 'seo', 'copy'], label: 'Content', icon: '✍️', color: 'text-green-400 bg-green-400/10 border-green-400/20' },
  { keywords: ['mobile', 'ios', 'android', 'flutter', 'react native'], label: 'Mobile', icon: '📱', color: 'text-orange-400 bg-orange-400/10 border-orange-400/20' },
]

function getCategory(title: string, desc: string) {
  const text = (title + ' ' + desc).toLowerCase()
  return CATEGORY_MAP.find(c => c.keywords.some(k => text.includes(k))) ?? { label: 'Other', icon: '💼', color: 'text-muted-foreground bg-muted/30 border-border/40' }
}

function timeAgo(date: string) {
  const diff = Date.now() - new Date(date).getTime()
  const h = Math.floor(diff / 3600000)
  if (h < 1) return 'just now'
  if (h < 24) return `${h}h ago`
  return `${Math.floor(h / 24)}d ago`
}

const SORTS = ['Newest', 'Budget: High', 'Budget: Low', 'Most Applicants']

export default function MarketplacePage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [applied, setApplied] = useState<Record<string, boolean>>({})
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('Newest')
  const [activeCategory, setActiveCategory] = useState('All')

  useEffect(() => {
    fetch('/api/marketplace')
      .then(r => r.json())
      .then(data => { setProjects(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  async function apply(projectId: string) {
    setApplied(prev => ({ ...prev, [projectId]: true }))
    await fetch(`/api/projects/${projectId}/apply`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
  }

  const categories = useMemo(() => {
    const cats = new Set(projects.map(p => getCategory(p.title, p.description).label))
    return ['All', ...Array.from(cats)]
  }, [projects])

  const filtered = useMemo(() => {
    let list = [...projects]
    if (search) list = list.filter(p => (p.title + p.description).toLowerCase().includes(search.toLowerCase()))
    if (activeCategory !== 'All') list = list.filter(p => getCategory(p.title, p.description).label === activeCategory)
    if (sort === 'Budget: High') list.sort((a, b) => b.totalBudget - a.totalBudget)
    else if (sort === 'Budget: Low') list.sort((a, b) => a.totalBudget - b.totalBudget)
    else if (sort === 'Most Applicants') list.sort((a, b) => b.applications.length - a.applications.length)
    else list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    return list
  }, [projects, search, sort, activeCategory])

  const totalBudget = projects.reduce((s, p) => s + p.totalBudget, 0)

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">

        {/* Header */}
        <div>
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-3">
            <Link href="/freelancer" className="hover:text-foreground transition-colors">Dashboard</Link>
            <span>/</span>
            <span className="text-foreground">Marketplace</span>
          </div>
          <div className="flex items-end justify-between gap-4">
            <div>
              <h1 className="text-3xl font-black">Marketplace</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {loading ? 'Loading...' : `${projects.length} open project${projects.length !== 1 ? 's' : ''} · $${totalBudget.toLocaleString()} total available`}
              </p>
            </div>
          </div>
        </div>

        {/* Search + Sort */}
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">🔍</span>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search projects..."
              className="w-full h-10 rounded-lg border border-border bg-muted/20 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
            />
          </div>
          <select
            value={sort}
            onChange={e => setSort(e.target.value)}
            className="h-10 rounded-lg border border-border bg-muted/20 px-3 text-sm font-mono text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
          >
            {SORTS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Category filters */}
        <div className="flex gap-2 flex-wrap">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`h-7 px-3 rounded-full text-xs font-mono font-bold border transition-all ${
                activeCategory === cat
                  ? 'bg-primary text-primary-foreground border-primary'
                  : 'border-border/50 text-muted-foreground hover:text-foreground hover:border-border'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Project list */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-card border border-border/40 rounded-2xl p-6 animate-pulse">
                <div className="h-4 bg-muted/40 rounded w-1/3 mb-3" />
                <div className="h-6 bg-muted/40 rounded w-2/3 mb-2" />
                <div className="h-3 bg-muted/40 rounded w-full" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-dashed border-border/40 rounded-2xl p-16 text-center">
            <div className="text-4xl mb-3">🔍</div>
            <p className="font-semibold">No projects match your search.</p>
            <p className="text-sm text-muted-foreground mt-1">Try a different keyword or category.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map(p => {
              const cat = getCategory(p.title, p.description)
              const hasApplied = applied[p.id] ?? false
              const avgPayout = p.milestones.length > 0
                ? p.totalBudget / p.milestones.length
                : p.totalBudget

              return (
                <div
                  key={p.id}
                  className="group bg-card border border-border/40 hover:border-primary/40 rounded-2xl p-6 transition-all"
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-5">

                    {/* Left */}
                    <div className="flex-1 min-w-0 space-y-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`inline-flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded-full border ${cat.color}`}>
                          {cat.icon} {cat.label}
                        </span>
                        <span className="text-xs font-mono text-muted-foreground">by {p.employer.name}</span>
                        <span className="text-xs font-mono text-muted-foreground/50">·</span>
                        <span className="text-xs font-mono text-muted-foreground">{timeAgo(p.createdAt)}</span>
                      </div>

                      <h2 className="font-black text-lg leading-tight group-hover:text-primary transition-colors">
                        {p.title}
                      </h2>

                      <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                        {p.description}
                      </p>

                      <div className="flex items-center gap-4 pt-1">
                        <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                          <span>📋</span>
                          <span>{p.milestones.length} milestone{p.milestones.length !== 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                          <span>💰</span>
                          <span>~${avgPayout.toFixed(0)} per milestone</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-mono text-muted-foreground">
                          <span>👥</span>
                          <span>{p.applications.length} applied</span>
                        </div>
                      </div>
                    </div>

                    {/* Right */}
                    <div className="flex md:flex-col items-center md:items-end justify-between md:justify-start gap-4 md:gap-3 shrink-0 md:min-w-[120px]">
                      <div className="text-right">
                        <div className="text-2xl font-black font-mono text-primary">${p.totalBudget.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">budget</div>
                      </div>
                      <button
                        onClick={() => apply(p.id)}
                        disabled={hasApplied}
                        className={`h-9 px-5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                          hasApplied
                            ? 'bg-primary/10 text-primary border border-primary/30 cursor-default'
                            : 'bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105'
                        }`}
                      >
                        {hasApplied ? '✓ Applied' : 'Apply Now'}
                      </button>
                    </div>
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
