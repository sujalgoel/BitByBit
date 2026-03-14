import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') {
    return NextResponse.json({ error: 'Employers only' }, { status: 403 })
  }

  const { id } = await params
  const milestone = await prisma.milestone.findUnique({
    where: { id },
    include: {
      project: true,
      submissions: { orderBy: { submittedAt: 'desc' }, take: 1 },
    },
  })

  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (milestone.project.employerId !== session.user.id) {
    return NextResponse.json({ error: 'Not your project' }, { status: 403 })
  }

  const latest = milestone.submissions[0]
  if (!latest) return NextResponse.json({ error: 'No submission to dispute' }, { status: 400 })

  await prisma.submission.update({
    where: { id: latest.id },
    data: { disputed: true },
  })

  await prisma.project.update({
    where: { id: milestone.projectId },
    data: { status: 'DISPUTED' },
  })

  return NextResponse.json({ ok: true })
}
