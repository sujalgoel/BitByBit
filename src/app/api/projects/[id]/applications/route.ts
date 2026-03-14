import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') {
    return NextResponse.json({ error: 'Employers only' }, { status: 403 })
  }

  const { id } = await params
  const project = await prisma.project.findUnique({ where: { id } })
  if (!project || project.employerId !== session.user.id) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  const applications = await prisma.application.findMany({
    where: { projectId: id, status: 'PENDING' },
    include: { freelancer: { select: { id: true, name: true, email: true, pfiScore: true } } },
    orderBy: { createdAt: 'asc' },
  })

  return NextResponse.json(applications)
}
