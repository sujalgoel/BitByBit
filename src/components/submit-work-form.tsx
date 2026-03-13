'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

const TYPES = [
  { value: 'CODE', label: 'Code', hint: 'GitHub / GitLab repo' },
  { value: 'CONTENT', label: 'Content', hint: 'Doc / Article URL' },
  { value: 'DESIGN', label: 'Design', hint: 'Figma / Image URL' },
]

export function SubmitWorkForm({ milestoneId }: { milestoneId: string }) {
  const router = useRouter()
  const [form, setForm] = useState({ deliverableUrl: '', deliverableType: 'CODE', notes: '' })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setStatus('Submitting...')

    const res = await fetch(`/api/milestones/${milestoneId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    if (!res.ok) {
      const data = await res.json()
      setStatus(`Error: ${data.error}`)
      setLoading(false)
      return
    }

    setStatus('Submitted — AI is evaluating your work...')
    setTimeout(() => router.refresh(), 3000)
  }

  return (
    <form onSubmit={handleSubmit} className="bg-muted/20 border border-primary/20 border-t-0 rounded-b-xl p-5 space-y-4">
      <p className="text-xs font-mono text-primary uppercase tracking-wider">Submit Work for AI Review</p>

      <div className="flex gap-2">
        {TYPES.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setForm({ ...form, deliverableType: t.value })}
            className={`flex-1 h-9 rounded-lg border text-xs font-bold transition-all ${
              form.deliverableType === t.value
                ? 'border-primary bg-primary text-primary-foreground'
                : 'border-border bg-muted/20 text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono text-muted-foreground">
          {TYPES.find((t) => t.value === form.deliverableType)?.hint ?? 'URL'}
        </label>
        <input
          value={form.deliverableUrl}
          onChange={(e) => setForm({ ...form, deliverableUrl: e.target.value })}
          placeholder="https://github.com/you/repo"
          required
          className="w-full h-9 rounded-lg border border-border bg-background/50 px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-mono text-muted-foreground">Notes for AI (optional)</label>
        <input
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
          placeholder="Context the AI should know..."
          className="w-full h-9 rounded-lg border border-border bg-background/50 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
        />
      </div>

      {status && (
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
          {status}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full h-9 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 disabled:opacity-40 transition-all"
      >
        {loading ? 'Submitting...' : 'Submit for AI Review'}
      </button>
    </form>
  )
}
