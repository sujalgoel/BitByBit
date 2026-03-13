import { NextRequest, NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { prisma } from '@/lib/prisma'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 })
  }

  if (event.type === 'payment_intent.succeeded') {
    const pi = event.data.object
    await prisma.project.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: 'ACTIVE' },
    })
  }

  if (event.type === 'payment_intent.payment_failed') {
    const pi = event.data.object
    await prisma.project.updateMany({
      where: { stripePaymentIntentId: pi.id },
      data: { status: 'DISPUTED' },
    })
  }

  return NextResponse.json({ received: true })
}
