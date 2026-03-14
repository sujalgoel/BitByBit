import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { MilestoneCard } from '@/components/milestone-card'
import { AgentFeed } from '@/components/agent-feed'
import { AssignFreelancer } from '@/components/assign-freelancer'
import { ApplicantsList } from '@/components/applicants-list'
import { AppHeader } from '@/components/app-header'

const statusDot: Record<string, string> = {
  DRAFT: 'bg-muted-foreground',
  ACTIVE: 'bg-primary',
  SETTLED: 'bg-accent-foreground',
  DISPUTED: 'bg-destructive',
}

export default async function EmployerProjectPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') redirect('/login')

  const { id } = await params
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      milestones: {
        orderBy: { order: 'asc' },
        include: { submissions: { orderBy: { submittedAt: 'desc' }, take: 1 } },
      },
      freelancer: { select: { id: true, name: true, email: true, pfiScore: true } },
    },
  })

  if (!project || project.employerId !== session.user.id) notFound()

  const approved = project.milestones.filter((m) => m.status === 'APPROVED').length
  const totalPaid = project.milestones.reduce((sum, m) => sum + (m.paidAmount ?? 0), 0)
    + (project.successFeePaid ? (project.successFee ?? 0) : 0)
  const pct = project.milestones.length > 0 ? (approved / project.milestones.length) * 100 : 0

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Link href="/employer" className="hover:text-foreground transition-colors">Dashboard</Link>
          <span>/</span>
          <span className="text-foreground truncate max-w-xs">{project.title}</span>
        </div>

        <div className="flex items-start justify-between gap-6">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2.5 mb-2">
              <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${statusDot[project.status] ?? 'bg-muted-foreground'}`} />
              <span className="text-xs font-mono text-muted-foreground">{project.status}</span>
            </div>
            <h1 className="text-3xl font-black leading-tight">{project.title}</h1>
            <p className="text-muted-foreground text-sm mt-2 line-clamp-2">{project.description}</p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono">${project.totalBudget.toLocaleString()}</div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Total Budget</div>
            <div className="text-xs text-muted-foreground/60 font-mono mt-0.5">+${(project.totalBudget * 0.10).toFixed(2)} platform fee (10%)</div>
          </div>
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono text-primary">${totalPaid.toFixed(2)}</div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Released</div>
          </div>
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono text-accent-foreground">
              ${(project.totalBudget * 0.05).toFixed(2)}
            </div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">
              Success Fee {project.successFeePaid ? '✓' : '(on completion)'}
            </div>
          </div>
          <div className="bg-card border border-border/40 rounded-xl p-4">
            <div className="text-2xl font-black font-mono">{approved}<span className="text-muted-foreground">/{project.milestones.length}</span></div>
            <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Milestones Done</div>
            <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
              <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
        </div>

        {project.freelancer ? (
          <div className="bg-card border border-border/40 rounded-xl p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider mb-1">Assigned Freelancer</p>
              <div className="font-bold">{project.freelancer.name}</div>
              <div className="text-sm text-muted-foreground font-mono">{project.freelancer.email}</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-black font-mono text-primary">{project.freelancer.pfiScore}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider">PFI Score</div>
            </div>
          </div>
        ) : project.status === 'ACTIVE' ? (
          <div className="space-y-4">
            <div className="bg-card border border-border/40 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-mono text-muted-foreground uppercase tracking-wider">Applicants</p>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground font-mono">Invite link:</span>
                  <code className="text-xs font-mono bg-muted/40 px-2 py-0.5 rounded select-all">
                    vouch-core.vercel.app/freelancer/marketplace/{id}
                  </code>
                </div>
              </div>
              <ApplicantsList projectId={id} />
            </div>
            <div className="border border-dashed border-border/30 rounded-xl p-4">
              <p className="text-xs font-mono text-muted-foreground mb-2">Or assign directly by ID</p>
              <AssignFreelancer projectId={id} />
            </div>
          </div>
        ) : null}

        <div className="space-y-3">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Milestones</p>
          {project.milestones.map((m) => (
            <div key={m.id} className="space-y-2">
              <MilestoneCard milestone={m} />
              {(m.status === 'REJECTED' || m.status === 'SUBMITTED') && (
                <form action={`/api/milestones/${m.id}/approve`} method="POST">
                  <button
                    type="submit"
                    className="w-full h-10 rounded-lg bg-primary text-primary-foreground text-sm font-bold hover:bg-primary/90 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>✓</span> Approve & Release ${m.payoutAmount}
                  </button>
                </form>
              )}
              <div className="flex items-center justify-end gap-3 px-1">
                {m.status === 'APPROVED' && m.submissions[0]?.disputed === false && project.status !== 'DISPUTED' && (
                  <form action={`/api/milestones/${m.id}/dispute`} method="POST">
                    <button
                      type="submit"
                      className="text-xs font-mono text-destructive hover:underline px-2 py-1"
                    >
                      Raise Dispute
                    </button>
                  </form>
                )}
                {m.submissions[0]?.disputed && (
                  <div className="text-xs font-mono text-destructive px-2">⚠ Disputed</div>
                )}
              </div>
            </div>
          ))}
        </div>

        {project.status === 'ANALYZING' && (
          <div className="space-y-3">
            <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Live Agent Activity</p>
            <AgentFeed projectId={id} />
          </div>
        )}
      </main>
    </div>
  )
}
