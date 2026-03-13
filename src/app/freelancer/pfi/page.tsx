import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { runPFIAgent } from '@/lib/agents/pfi-agent'
import { PFIScoreCard } from '@/components/pfi-score-card'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'

export default async function PFIPage() {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') redirect('/login')

  const pfiData = await runPFIAgent(session.user.id)

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-lg mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Link href="/freelancer" className="hover:text-foreground transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-foreground">PFI Score</span>
        </div>

        <div>
          <h1 className="text-3xl font-black">Professional Fidelity Index</h1>
          <p className="text-muted-foreground text-sm mt-1">Your AI-computed reputation score based on work quality and reliability.</p>
        </div>

        <PFIScoreCard data={pfiData} />
      </main>
    </div>
  )
}
