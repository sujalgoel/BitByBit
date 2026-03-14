'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { DatePicker } from '@/components/ui/date-picker'

export default function NewProjectPage() {
  const router = useRouter()
  const [form, setForm] = useState({ title: '', description: '', totalBudget: '', deadline: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setStatus('Creating project and funding escrow...')

    const res = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      setStatus('Error creating project.')
      setLoading(false)
      return
    }

    const project = await res.json()
    setStatus('AI is analyzing your brief and generating milestones...')

    let attempts = 0
    const poll = setInterval(async () => {
      attempts++
      if (attempts > 60) {
        clearInterval(poll)
        router.push(`/employer/${project.id}`)
        return
      }
      try {
        const check = await fetch(`/api/projects/${project.id}`)
        const data = await check.json()
        if (data.status === 'ACTIVE') {
          clearInterval(poll)
          router.push(`/employer/${project.id}`)
        }
      } catch {
        clearInterval(poll)
        router.push(`/employer/${project.id}`)
      }
    }, 2000)
  }

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-2xl mx-auto px-6 py-10">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground mb-8">
          <Link href="/employer" className="hover:text-foreground transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-foreground">New Project</span>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-black">Post a Project</h1>
          <p className="text-muted-foreground text-sm mt-2">
            Describe your project in plain English — the AI generates milestones automatically.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-1.5">
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Project Title</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="e.g. E-commerce Platform Redesign"
              required
              className="w-full h-10 rounded-lg border border-border bg-muted/20 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Project Brief</label>
            <p className="text-xs text-muted-foreground/60">Be detailed — the AI uses this to generate meaningful milestones</p>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe what you need built, the tech stack, deliverables, and any specific requirements..."
              required
              rows={6}
              className="w-full rounded-lg border border-border bg-muted/20 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none placeholder:text-muted-foreground/40"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Total Budget (USD)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-mono">$</span>
                <input
                  type="number"
                  value={form.totalBudget}
                  onChange={(e) => setForm({ ...form, totalBudget: e.target.value })}
                  placeholder="2000"
                  required
                  className="w-full h-10 rounded-lg border border-border bg-muted/20 pl-7 pr-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Final Deadline</label>
              <DatePicker
                value={form.deadline}
                onChange={(v) => setForm({ ...form, deadline: v })}
                placeholder="Select deadline..."
                disabled={loading}
              />
              <input type="hidden" value={form.deadline} required />
            </div>
          </div>

          {form.totalBudget && parseFloat(form.totalBudget) > 0 && (
            <div className="rounded-lg border border-border/40 bg-muted/20 px-4 py-3 space-y-1.5 font-mono text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Project budget</span>
                <span>${parseFloat(form.totalBudget).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Platform fee (10%)</span>
                <span>${(parseFloat(form.totalBudget) * 0.10).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-muted-foreground/50 text-[10px]">
                <span>↳ includes 5% success bonus (returned to freelancer on full delivery)</span>
                <span>${(parseFloat(form.totalBudget) * 0.05).toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-foreground border-t border-border/40 pt-1.5">
                <span>Total charged</span>
                <span>${(parseFloat(form.totalBudget) * 1.10).toFixed(2)}</span>
              </div>
            </div>
          )}

          {status && (
            <div className="flex items-center gap-3 rounded-lg border border-primary/20 bg-primary/5 px-4 py-3">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse shrink-0" />
              <p className="text-sm text-muted-foreground font-mono">{status}</p>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full h-11 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 disabled:opacity-50 transition-all"
          >
            {loading ? 'Processing...' : 'Analyze with AI & Fund Escrow'}
          </button>
        </form>
      </main>
    </div>
  )
}
