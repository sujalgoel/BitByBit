import { prisma } from '@/lib/prisma'
import { logAgentStep } from '@/lib/agent-logger'

export interface PFIMetrics {
  avgQAScore: number
  deadlineAdherenceRate: number
  completionRate: number
  disputeFreeRate: number
}

export interface PFIResult {
  score: number
  metrics: PFIMetrics
  breakdown: string
  totalMilestones: number
}

export function calculatePFI(metrics: PFIMetrics): number {
  const score =
    (metrics.avgQAScore * 0.4 +
      metrics.deadlineAdherenceRate * 0.3 +
      metrics.completionRate * 0.2 +
      metrics.disputeFreeRate * 0.1) *
    1000
  return Math.round(score)
}

export async function runPFIAgent(userId: string): Promise<PFIResult> {
  const start = Date.now()

  await logAgentStep({
    agentType: 'PFI',
    message: `Fetching history for freelancer ${userId}`,
    userId,
  })

  const submissions = await prisma.submission.findMany({
    where: { freelancerId: userId, qaVerdict: { not: null } },
    include: { milestone: true },
  })

  if (submissions.length === 0) {
    await prisma.user.update({ where: { id: userId }, data: { pfiScore: 500 } })
    return {
      score: 500,
      metrics: { avgQAScore: 0, deadlineAdherenceRate: 0, completionRate: 0, disputeFreeRate: 0 },
      breakdown: 'No completed milestones yet. Default PFI of 500 assigned.',
      totalMilestones: 0,
    }
  }

  const total = submissions.length
  const approved = submissions.filter((s) => s.qaVerdict === 'FULL' || s.qaVerdict === 'PARTIAL')
  const onTime = submissions.filter(
    (s) => new Date(s.submittedAt) <= new Date(s.milestone.dueDate)
  )

  const disputed = submissions.filter((s) => s.disputed)
  const avgQAScore =
    approved.length > 0
      ? approved.reduce((sum, s) => sum + (s.qaScore ?? 0), 0) / approved.length / 100
      : 0
  const deadlineAdherenceRate = onTime.length / total
  const completionRate = approved.length / total
  const disputeFreeRate = disputed.length === 0 ? 1.0 : (total - disputed.length) / total

  const metrics: PFIMetrics = { avgQAScore, deadlineAdherenceRate, completionRate, disputeFreeRate }
  const score = calculatePFI(metrics)

  await prisma.user.update({ where: { id: userId }, data: { pfiScore: score } })

  const breakdown = `PFI ${score}/1000 — QA Score: ${Math.round(avgQAScore * 100)}% (×0.4) | On-time: ${Math.round(deadlineAdherenceRate * 100)}% (×0.3) | Completion: ${Math.round(completionRate * 100)}% (×0.2) | Dispute-free: 100% (×0.1). Based on ${total} milestone(s).`

  await logAgentStep({
    agentType: 'PFI',
    message: `PFI updated to ${score}`,
    userId,
    output: { score, metrics },
    durationMs: Date.now() - start,
  })

  return { score, metrics, breakdown, totalMilestones: total }
}
