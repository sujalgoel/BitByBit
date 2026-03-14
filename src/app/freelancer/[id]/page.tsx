import { auth } from '@/lib/auth'
import { redirect, notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { MilestoneCard } from '@/components/milestone-card'
import { AgentFeed } from '@/components/agent-feed'
import { SubmitWorkForm } from '@/components/submit-work-form'
import { AppHeader } from '@/components/app-header'

const statusDot: Record<string, string> = {
  DRAFT: 'bg-muted-foreground',
  ACTIVE: 'bg-primary',
  SETTLED: 'bg-accent-foreground',
  DISPUTED: 'bg-destructive',
}

export default async function FreelancerProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') redirect('/login')

  const { id } = await params
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      milestones: {
        orderBy: { order: 'asc' },
        include: { submissions: { orderBy: { submittedAt: 'desc' }, take: 1, select: { qaVerdict: true, qaReasoning: true, qaScore: true, deliverableUrl: true, deliverableType: true } } },
      },
      employer: { select: { name: true } },
    },
  })

  if (!project || project.freelancerId !== session.user.id) notFound()

  const nextMilestone = project.milestones.find((m) => m.status === 'PENDING' || m.status === 'REJECTED')
  const approved = project.milestones.filter((m) => m.status === 'APPROVED').length
  const total = project.milestones.length
  const earned = project.milestones.reduce((sum, m) => sum + (m.paidAmount ?? 0), 0)

  return (
    <div className="min-h-screen">
      <AppHeader />

      <main className="max-w-5xl mx-auto px-6 py-10 space-y-8">
        <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
          <Link href="/freelancer" className="hover:text-foreground transition-colors">Dashboard</Link>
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
            <p className="text-muted-foreground text-sm mt-1 font-mono">by {project.employer.name} · ${project.totalBudget.toLocaleString()} total</p>
          </div>
        </div>

        {total > 0 && (
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-card border border-border/40 rounded-xl p-4">
              <div className="text-2xl font-black font-mono text-primary">${earned.toFixed(2)}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Earned</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl p-4">
              <div className="text-2xl font-black font-mono">${(project.totalBudget - earned).toFixed(2)}</div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Remaining</div>
            </div>
            <div className="bg-card border border-border/40 rounded-xl p-4">
              <div className="text-2xl font-black font-mono">{approved}<span className="text-muted-foreground">/{total}</span></div>
              <div className="text-xs text-muted-foreground font-mono uppercase tracking-wider mt-1">Milestones</div>
              <div className="mt-2 h-1 bg-muted rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all" style={{ width: `${(approved / total) * 100}%` }} />
              </div>
            </div>
          </div>
        )}

        <div className="space-y-3">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Milestones</p>
          {project.milestones.map((m) => (
            <div key={m.id}>
              <MilestoneCard milestone={m} />
              {nextMilestone?.id === m.id && <SubmitWorkForm milestoneId={m.id} />}
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <p className="text-xs font-mono text-muted-foreground uppercase tracking-widest">Agent Activity</p>
          <AgentFeed projectId={id} />
        </div>
      </main>
    </div>
  )
}
