'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface Applicant {
  id: string
  message: string | null
  createdAt: string
  freelancer: { id: string; name: string; email: string; pfiScore: number }
}

export function ApplicantsList({ projectId }: { projectId: string }) {
  const router = useRouter()
  const [applicants, setApplicants] = useState<Applicant[]>([])
  const [loading, setLoading] = useState(true)
  const [assigning, setAssigning] = useState<string | null>(null)

  useEffect(() => {
    fetch(`/api/projects/${projectId}/applications`)
      .then((r) => r.json())
      .then((data) => { setApplicants(Array.isArray(data) ? data : []); setLoading(false) })
  }, [projectId])

  async function accept(freelancerId: string) {
    setAssigning(freelancerId)
    await fetch(`/api/projects/${projectId}/assign`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ freelancerId }),
    })
    router.refresh()
  }

  if (loading) return <div className="text-xs font-mono text-muted-foreground">Loading applicants...</div>

  if (applicants.length === 0) {
    return (
      <div className="border border-dashed border-border/40 rounded-xl p-5 text-center">
        <p className="text-sm text-muted-foreground">No applicants yet.</p>
        <p className="text-xs text-muted-foreground/50 mt-1">Freelancers can find this project on the marketplace.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {applicants.map((a) => (
        <div key={a.id} className="bg-card border border-border/40 rounded-xl p-4 flex items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-semibold">{a.freelancer.name}</div>
            <div className="text-xs text-muted-foreground font-mono">{a.freelancer.email}</div>
            {a.message && <div className="text-xs text-muted-foreground mt-1 italic">&quot;{a.message}&quot;</div>}
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="text-right">
              <div className="text-xl font-black font-mono text-primary">{a.freelancer.pfiScore}</div>
              <div className="text-xs text-muted-foreground font-mono">PFI</div>
            </div>
            <button
              onClick={() => accept(a.freelancer.id)}
              disabled={assigning !== null}
              className="h-8 px-4 rounded-lg bg-primary text-primary-foreground text-xs font-bold hover:bg-primary/90 disabled:opacity-50 transition-all"
            >
              {assigning === a.freelancer.id ? '...' : 'Accept'}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
