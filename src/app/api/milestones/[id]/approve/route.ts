import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { triggerPayout } from '@/lib/stripe'
import { logAgentStep } from '@/lib/agent-logger'
import { handleProjectSettled } from '@/lib/agents/orchestrator'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') {
    return NextResponse.json({ error: 'Employers only' }, { status: 403 })
  }

  const { id } = await params
  const milestone = await prisma.milestone.findUnique({
    where: { id },
    include: { project: true },
  })

  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (milestone.project.employerId !== session.user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }
  if (milestone.status === 'APPROVED') {
    return NextResponse.json({ error: 'Already approved' }, { status: 400 })
  }
  if (milestone.status === 'PENDING') {
    return NextResponse.json({ error: 'No submission to approve yet' }, { status: 400 })
  }

  await prisma.milestone.update({
    where: { id },
    data: { status: 'APPROVED', paidAmount: milestone.payoutAmount },
  })

  const freelancerId = milestone.project.freelancerId
  if (freelancerId) {
    await triggerPayout({ projectId: milestone.projectId, milestoneId: id, amount: milestone.payoutAmount, freelancerId })
  }

  await logAgentStep({
    agentType: 'ORCHESTRATOR',
    message: `Manual approval by employer: milestone "${milestone.title}" — $${milestone.payoutAmount} released`,
    projectId: milestone.projectId,
  })

  const remaining = await prisma.milestone.findMany({
    where: { projectId: milestone.projectId, status: { in: ['PENDING', 'SUBMITTED'] } },
  })

  if (remaining.length === 0 && freelancerId) {
    await prisma.project.update({ where: { id: milestone.projectId }, data: { status: 'SETTLED' } })
    await handleProjectSettled({ projectId: milestone.projectId, freelancerId })
  }

  return NextResponse.json({ ok: true })
}
