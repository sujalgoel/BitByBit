'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'

export function ApproveButton({ milestoneId, payoutAmount }: { milestoneId: string; payoutAmount: number }) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleApprove() {
    setLoading(true)
    await fetch(`/api/milestones/${milestoneId}/approve`, { method: 'POST' })
    setDone(true)
    setLoading(false)
    router.refresh()
  }

  if (done) {
    return (
      <div className="w-full h-10 rounded-lg bg-primary/10 border border-primary/30 text-primary text-sm font-bold flex items-center justify-center gap-2">
        ✓ Approved — payment released
      </div>
    )
  }

  return (
    <button
      onClick={handleApprove}
      disabled={loading}
      className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 disabled:opacity-50 transition-all flex items-center justify-center gap-2 cursor-pointer"
    >
      {loading ? 'Releasing payment...' : `✓ Approve & Release $${payoutAmount}`}
    </button>
  )
}
