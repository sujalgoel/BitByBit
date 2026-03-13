import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      milestones: {
        orderBy: { order: 'asc' },
        include: { submissions: { orderBy: { submittedAt: 'desc' }, take: 1 } },
      },
      employer: { select: { id: true, name: true, email: true } },
      freelancer: { select: { id: true, name: true, email: true, pfiScore: true } },
    },
  })

  if (!project) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const isOwner =
    project.employer.id === session.user.id || project.freelancer?.id === session.user.id
  if (!isOwner) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

  return NextResponse.json(project)
}
