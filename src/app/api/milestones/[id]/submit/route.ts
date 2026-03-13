import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { handleMilestoneSubmitted } from '@/lib/agents/orchestrator'
import { DeliverableType } from '@prisma/client'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') {
    return NextResponse.json({ error: 'Freelancers only' }, { status: 403 })
  }

  const { id } = await params
  const { deliverableUrl, deliverableType, notes } = await req.json()

  if (!deliverableUrl || !deliverableType) {
    return NextResponse.json({ error: 'Missing deliverableUrl or deliverableType' }, { status: 400 })
  }

  const milestone = await prisma.milestone.findUnique({
    where: { id },
    include: { project: true },
  })

  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (milestone.project.freelancerId !== session.user.id) {
    return NextResponse.json({ error: 'Not assigned to this project' }, { status: 403 })
  }
  if (milestone.status !== 'PENDING') {
    return NextResponse.json({ error: 'Milestone already submitted or resolved' }, { status: 400 })
  }

  const submission = await prisma.submission.create({
    data: {
      milestoneId: id,
      freelancerId: session.user.id,
      deliverableUrl,
      deliverableType: deliverableType as DeliverableType,
      notes,
    },
  })

  await prisma.milestone.update({ where: { id }, data: { status: 'SUBMITTED' } })

  handleMilestoneSubmitted({
    submissionId: submission.id,
    projectId: milestone.projectId,
    milestoneId: id,
    freelancerId: session.user.id,
    deliverableUrl,
    deliverableType,
    checklist: milestone.checklist as { item: string; required: boolean; weight: number }[],
    payoutAmount: milestone.payoutAmount,
  }).catch(console.error)

  return NextResponse.json(submission, { status: 201 })
}
