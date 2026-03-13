import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') {
    return NextResponse.json({ error: 'Employers only' }, { status: 403 })
  }

  const { id } = await params
  const { freelancerId } = await req.json()

  const project = await prisma.project.findUnique({ where: { id } })
  if (!project || project.employerId !== session.user.id) {
    return NextResponse.json({ error: 'Not found or not authorized' }, { status: 404 })
  }
  if (project.status !== 'ACTIVE') {
    return NextResponse.json({ error: 'Project must be ACTIVE to assign' }, { status: 400 })
  }

  const freelancer = await prisma.user.findUnique({ where: { id: freelancerId } })
  if (!freelancer || freelancer.role !== 'FREELANCER') {
    return NextResponse.json({ error: 'Freelancer not found' }, { status: 404 })
  }

  const updated = await prisma.project.update({
    where: { id },
    data: { freelancerId, assignedAt: new Date(), status: 'ACTIVE' },
  })
  return NextResponse.json(updated)
}
