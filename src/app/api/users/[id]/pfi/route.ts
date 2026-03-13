import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { runPFIAgent } from '@/lib/agents/pfi-agent'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { id } = await params
  const user = await prisma.user.findUnique({
    where: { id },
    select: { id: true, pfiScore: true, role: true },
  })
  if (!user || user.role !== 'FREELANCER')
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const result = await runPFIAgent(id)
  return NextResponse.json(result)
}
