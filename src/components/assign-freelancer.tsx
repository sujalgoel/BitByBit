'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function AssignFreelancer({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [freelancerId, setFreelancerId] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleAssign() {
    if (!freelancerId.trim()) return
    setLoading(true)
    setError('')

    const res = await fetch(`/api/projects/${projectId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ freelancerId }),
    })

    if (!res.ok) {
      const data = await res.json()
      setError(data.error)
      setLoading(false)
      return
    }
    router.refresh()
  }

  return (
    <div className="bg-card border border-border/40 rounded-xl p-5 border-l-2 border-l-primary/40">
      <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-3">Assign Freelancer</p>
      <div className="flex gap-3">
        <div className="flex-1">
          <input
            value={freelancerId}
            onChange={(e) => setFreelancerId(e.target.value)}
            placeholder="Paste freelancer user ID..."
            className="w-full h-9 rounded-lg border border-border bg-muted/20 px-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all placeholder:text-muted-foreground/40"
          />
        </div>
        <button
          onClick={handleAssign}
          disabled={loading || !freelancerId.trim()}
          className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 disabled:opacity-40 transition-all"
        >
          {loading ? '...' : 'Assign'}
        </button>
      </div>
      {error && <p className="text-destructive text-xs font-mono mt-2">{error}</p>}
    </div>
  )
}
