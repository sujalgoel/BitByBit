import Stripe from 'stripe'

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2026-02-25.clover',
})

export async function triggerPayout(params: {
  projectId: string
  milestoneId: string
  amount: number
  freelancerId: string
}): Promise<void> {
  console.log(
    `[STRIPE] Simulated payout: $${params.amount} to freelancer ${params.freelancerId} for milestone ${params.milestoneId}`
  )
}

export async function triggerRefund(params: {
  stripePaymentIntentId: string
  amount: number
  reason: string
}): Promise<void> {
  await stripe.refunds.create({
    payment_intent: params.stripePaymentIntentId,
    amount: Math.round(params.amount * 100),
    reason: 'requested_by_customer',
  })
}
