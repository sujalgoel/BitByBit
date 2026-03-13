import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { triggerPayout } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { projectId, milestoneId, amount, freelancerId } = await req.json()
  await triggerPayout({ projectId, milestoneId, amount, freelancerId })
  return NextResponse.json({ ok: true })
}
