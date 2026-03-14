import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'FREELANCER') {
    return NextResponse.json({ error: 'Freelancers only' }, { status: 403 })
  }

  const { id } = await params
  const { message } = await req.json().catch(() => ({ message: '' }))

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project || project.status !== 'ACTIVE' || project.freelancerId) {
    return NextResponse.json({ error: 'Project not available' }, { status: 400 })
  }

  const application = await prisma.application.upsert({
    where: { projectId_freelancerId: { projectId: id, freelancerId: session.user.id } },
    update: { message },
    create: { projectId: id, freelancerId: session.user.id, message },
  })

  return NextResponse.json(application, { status: 201 })
}
