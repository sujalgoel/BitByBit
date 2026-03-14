import { prisma } from '@/lib/prisma'
import { logAgentStep } from '@/lib/agent-logger'
import { runRequirementAgent } from '@/lib/agents/requirement-agent'
import { runQAAgent } from '@/lib/agents/qa-agent'
import { runPFIAgent } from '@/lib/agents/pfi-agent'
import { triggerPayout, triggerRefund } from '@/lib/stripe'

export async function handleProjectCreated({
  projectId,
  brief,
  totalBudget,
  deadline,
}: {
  projectId: string
  brief: string
  totalBudget: number
  deadline: string
}) {
  await logAgentStep({ agentType: 'ORCHESTRATOR', message: 'Dispatching RequirementAgent', projectId })

  const milestones = await runRequirementAgent({ projectId, brief, totalBudget, deadline })

  const sum = milestones.reduce((acc, m) => acc + m.payoutAmount, 0)
  if (Math.abs(sum - totalBudget) > 0.01) {
    await logAgentStep({
      agentType: 'ORCHESTRATOR',
      message: `Budget mismatch: generated $${sum} vs target $${totalBudget} — proceeding with generated milestones`,
      projectId,
    })
  }

  await prisma.milestone.createMany({
    data: milestones.map((m) => ({
      projectId,
      title: m.title,
      description: m.description,
      checklist: m.checklist,
      payoutAmount: m.payoutAmount,
      dueDate: new Date(m.dueDate),
      order: m.order,
    })),
  })

  await prisma.project.update({ where: { id: projectId }, data: { status: 'ACTIVE' } })
  await logAgentStep({ agentType: 'ORCHESTRATOR', message: 'Project ACTIVE — milestones created', projectId })
}

export async function handleMilestoneSubmitted({
  submissionId,
  projectId,
  milestoneId,
  freelancerId,
  deliverableUrl,
  deliverableType,
  checklist,
  payoutAmount,
  alreadyPaid = 0,
}: {
  submissionId: string
  projectId: string
  milestoneId: string
  freelancerId: string
  deliverableUrl: string
  deliverableType: string
  checklist: { item: string; required: boolean; weight: number }[]
  payoutAmount: number
  alreadyPaid?: number
}) {
  await logAgentStep({ agentType: 'ORCHESTRATOR', message: 'Dispatching QAAgent', projectId })

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { stripePaymentIntentId: true },
  })

  const result = await runQAAgent({
    submissionId,
    projectId,
    milestoneId,
    deliverableUrl,
    deliverableType,
    checklist,
  })

  const { verdict, score } = result

  // Calculate incremental payout — only pay what hasn't been paid yet
  const totalEarned =
    verdict === 'FULL'
      ? payoutAmount
      : verdict === 'PARTIAL'
        ? (score / 100) * payoutAmount
        : alreadyPaid
  const incrementalPayout = Math.max(0, totalEarned - alreadyPaid)
  const newTotalPaid = alreadyPaid + incrementalPayout

  // PARTIAL → keep REJECTED so freelancer can resubmit for full amount
  const newStatus = verdict === 'FULL' ? 'APPROVED' : 'REJECTED'

  await prisma.submission.update({
    where: { id: submissionId },
    data: { qaVerdict: verdict, qaScore: score, qaReasoning: result.reasoning },
  })

  await prisma.milestone.update({
    where: { id: milestoneId },
    data: {
      status: newStatus,
      paidAmount: newTotalPaid > 0 ? newTotalPaid : undefined,
    },
  })

  if (incrementalPayout > 0) {
    await triggerPayout({ projectId, milestoneId, amount: incrementalPayout, freelancerId })
    await logAgentStep({ agentType: 'ORCHESTRATOR', message: `Payout triggered: $${incrementalPayout.toFixed(2)}`, projectId })
  }

  // Only refund when milestone is fully resolved (FULL verdict)
  const refundAmount = verdict === 'FULL' ? 0 : 0 // held in escrow until resolved
  if (refundAmount > 0 && project?.stripePaymentIntentId) {
    await triggerRefund({
      stripePaymentIntentId: project.stripePaymentIntentId,
      amount: refundAmount,
      reason: verdict,
    })
    await logAgentStep({ agentType: 'ORCHESTRATOR', message: `Refund triggered: $${refundAmount}`, projectId })
  }

  const remaining = await prisma.milestone.findMany({
    where: { projectId, status: { in: ['PENDING', 'SUBMITTED'] } },
  })

  if (remaining.length === 0) {
    await prisma.project.update({ where: { id: projectId }, data: { status: 'SETTLED' } })
    await logAgentStep({
      agentType: 'ORCHESTRATOR',
      message: 'Project SETTLED — all milestones resolved',
      projectId,
    })
    await handleProjectSettled({ projectId, freelancerId })
  }
}

export async function handleProjectSettled({
  projectId,
  freelancerId,
}: {
  projectId: string
  freelancerId: string
}) {
  const project = await prisma.project.findUnique({
    where: { id: projectId },
    include: { milestones: true },
  })

  if (project) {
    const anyRejected = project.milestones.some((m) => m.status === 'REJECTED')
    if (!anyRejected) {
      const successFee = Math.round(project.totalBudget * 0.05 * 100) / 100
      await prisma.project.update({
        where: { id: projectId },
        data: { successFee, successFeePaid: true },
      })
      await triggerPayout({ projectId, milestoneId: 'success-fee', amount: successFee, freelancerId })
      await logAgentStep({
        agentType: 'ORCHESTRATOR',
        message: `Success fee released: $${successFee} (5% of $${project.totalBudget})`,
        projectId,
      })
    }
  }

  await logAgentStep({ agentType: 'ORCHESTRATOR', message: 'Dispatching PFIAgent', projectId })
  const result = await runPFIAgent(freelancerId)
  await logAgentStep({ agentType: 'ORCHESTRATOR', message: `PFI updated: ${result.score}`, projectId })
}
