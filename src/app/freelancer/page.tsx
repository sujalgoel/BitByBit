import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'
import { PayoutButton } from '@/components/payout-modal'

const statusDot: Record<string, string> = {
  DRAFT: 'bg-muted-foreground',
  ACTIVE: 'bg-primary',
  SETTLED: 'bg-accent-foreground',
  DISPUTED: 'bg-destructive',
}

export default async function FreelancerDashboard() {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') redirect('/login')

  const [projects, user] = await Promise.all([
    prisma.project.findMany({
      where: { freelancerId: session.user.id },
      include: { milestones: true, employer: { select: { name: true } } },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.user.findUnique({ where: { id: session.user.id }, select: { pfiScore: true } }),
  ])

  const totalEarned = projects.reduce((sum, p) =>
    sum + p.milestones.reduce((ms, m) => ms + (m.paidAmount ?? 0), 0), 0
  )

  const pfiScore = user?.pfiScore ?? 500
  const pfiLabel = pfiScore >= 900 ? 'EXCELLENT' : pfiScore >= 750 ? 'GOOD' : pfiScore >= 600 ? 'FAIR' : 'BUILDING'

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Freelancer</p>
            <h1 className="text-3xl font-black">{session.user.name}</h1>
            <Link href="/freelancer/marketplace" className="inline-flex items-center gap-1.5 mt-2 text-xs font-mono text-primary hover:underline">
              <span>🌐</span> Browse Open Projects
            </Link>
          </div>
          <Link href="/freelancer/pfi" className="group">
            <div className="bg-card border border-border/40 rounded-xl px-5 py-3 text-right hover:border-primary/40 transition-all">
              <div className="text-3xl font-black font-mono text-primary">{pfiScore}</div>
              <div className="text-xs font-mono text-muted-foreground">{pfiLabel} · PFI Score</div>
            </div>
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="bg-card border border-border/40 rounded-xl p-4 flex items-center justify-between gap-3">
            <div>
              <div className="text-2xl font-black font-mono text-primary">${totalEarned.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Total Earned</div>
            </div>
            <PayoutButton totalEarned={totalEarned} />
          </div>
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono">{projects.length}</div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Projects</div>
          </div>
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono">{projects.filter(p => p.status === 'SETTLED').length}</div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Completed</div>
          </div>
        </div>

        {projects.length === 0 ? (
          <div className="border border-dashed border-border/40 rounded-xl py-20 text-center">
            <p className="text-muted-foreground text-sm">No projects assigned yet.</p>
            <Link href="/freelancer/marketplace" className="text-primary text-sm hover:underline mt-2 inline-block">
              Browse the marketplace →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Active Projects</p>
            {projects.map((p) => {
              const pending = p.milestones.filter((m) => m.status === 'PENDING').length
              const approved = p.milestones.filter((m) => m.status === 'APPROVED').length
              const total = p.milestones.length
              const pct = total > 0 ? (approved / total) * 100 : 0

              return (
                <Link key={p.id} href={`/freelancer/${p.id}`} className="block group">
                  <div className="bg-card border border-border/40 rounded-xl p-5 hover:border-primary/40 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot[p.status] ?? 'bg-muted-foreground'}`} />
                          <h2 className="font-bold truncate">{p.title}</h2>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">by {p.employer.name}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold">${p.totalBudget.toLocaleString()}</div>
                        {pending > 0 && (
                          <div className="text-xs font-mono text-primary mt-0.5">{pending} pending</div>
                        )}
                      </div>
                    </div>

                    {total > 0 && (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-mono text-muted-foreground mb-1.5">
                          <span>Progress</span>
                          <span>{approved}/{total} milestones</span>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                </Link>
              )
            })}
          </div>
        )}
      </main>
    </div>
  )
}
