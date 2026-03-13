import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { AppHeader } from '@/components/app-header'

export default async function EmployerDashboard() {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') redirect('/login')

  const projects = await prisma.project.findMany({
    where: { employerId: session.user.id },
    include: { milestones: true, freelancer: { select: { name: true } } },
    orderBy: { createdAt: 'desc' },
  })

  const totalBudget = projects.reduce((s, p) => s + p.totalBudget, 0)
  const active = projects.filter((p) => p.status === 'ACTIVE').length

  const statusDot: Record<string, string> = {
    DRAFT: 'bg-muted-foreground',
    ACTIVE: 'bg-primary',
    SETTLED: 'bg-accent',
    DISPUTED: 'bg-destructive',
  }

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest mb-1">Dashboard</p>
            <h1 className="text-3xl font-black">{session.user.name}</h1>
          </div>
          <Link
            href="/employer/new"
            className="h-9 px-4 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-all inline-flex items-center gap-2"
          >
            <span>+</span> New Project
          </Link>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Projects', value: projects.length, mono: false },
            { label: 'Active', value: active, mono: false },
            { label: 'Total Budget', value: `$${totalBudget.toLocaleString()}`, mono: true },
          ].map((s) => (
            <div key={s.label} className="bg-card border border-border/40 rounded-xl p-4">
              <div className={`text-2xl font-black ${s.mono ? 'font-mono' : ''}`}>{s.value}</div>
              <div className="text-xs text-muted-foreground mt-1 font-mono uppercase tracking-wider">{s.label}</div>
            </div>
          ))}
        </div>

        {projects.length === 0 ? (
          <div className="border border-dashed border-border/40 rounded-xl py-20 text-center">
            <p className="text-muted-foreground text-sm">No projects yet.</p>
            <Link href="/employer/new" className="text-primary text-sm hover:underline mt-1 inline-block">
              Create your first project →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Projects</p>
            {projects.map((p) => {
              const approved = p.milestones.filter((m) => m.status === 'APPROVED').length
              const total = p.milestones.length
              const pct = total > 0 ? (approved / total) * 100 : 0

              return (
                <Link key={p.id} href={`/employer/${p.id}`} className="block group">
                  <div className="bg-card border border-border/40 rounded-xl p-5 hover:border-primary/40 transition-all">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2 h-2 rounded-full shrink-0 ${statusDot[p.status] ?? 'bg-muted-foreground'}`} />
                          <h2 className="font-bold truncate">{p.title}</h2>
                        </div>
                        <p className="text-xs text-muted-foreground font-mono">
                          {p.freelancer ? `→ ${p.freelancer.name}` : 'Unassigned'}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono font-bold">${p.totalBudget.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground font-mono">{p.status}</div>
                      </div>
                    </div>

                    {total > 0 && (
                      <div className="mt-4">
                        <div className="flex justify-between text-xs font-mono text-muted-foreground mb-1.5">
                          <span>Milestones</span>
                          <span>{approved}/{total} approved</span>
                        </div>
                        <div className="h-1 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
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
