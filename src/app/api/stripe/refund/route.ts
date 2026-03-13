import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { triggerRefund } from '@/lib/stripe'

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { stripePaymentIntentId, amount, reason } = await req.json()
  await triggerRefund({ stripePaymentIntentId, amount, reason })
  return NextResponse.json({ ok: true })
}
