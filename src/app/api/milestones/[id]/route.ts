import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const milestone = await prisma.milestone.findUnique({
    where: { id },
    include: { submissions: { orderBy: { submittedAt: 'desc' } }, project: true },
  })

  if (!milestone) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  return NextResponse.json(milestone)
}
