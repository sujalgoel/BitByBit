import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { handleProjectCreated } from '@/lib/agents/orchestrator'
import { stripe } from '@/lib/stripe'

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const where =
    session.user.role === 'EMPLOYER'
      ? { employerId: session.user.id }
      : { freelancerId: session.user.id }

  const projects = await prisma.project.findMany({
    where,
    include: {
      milestones: { orderBy: { order: 'asc' } },
      employer: { select: { name: true } },
      freelancer: { select: { name: true } },
    },
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json(projects)
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session || session.user.role !== 'EMPLOYER') {
    return NextResponse.json({ error: 'Employers only' }, { status: 403 })
  }

  const { title, description, totalBudget, deadline } = await req.json()
  if (!title || !description || !totalBudget || !deadline) {
    return NextResponse.json({ error: 'Missing fields' }, { status: 400 })
  }

  let paymentIntent
  try {
    paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalBudget * 100),
      currency: 'usd',
      capture_method: 'automatic',
      metadata: { employerId: session.user.id },
    })
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err)
    return NextResponse.json({ error: `Stripe error: ${msg}` }, { status: 502 })
  }

  const project = await prisma.project.create({
    data: {
      title,
      description,
      totalBudget: parseFloat(totalBudget),
      stripePaymentIntentId: paymentIntent.id,
      employerId: session.user.id,
      status: 'ANALYZING',
    },
  })

  handleProjectCreated({
    projectId: project.id,
    brief: description,
    totalBudget: parseFloat(totalBudget),
    deadline,
  }).catch(console.error)

  return NextResponse.json(
    { ...project, clientSecret: paymentIntent.client_secret },
    { status: 201 }
  )
}
