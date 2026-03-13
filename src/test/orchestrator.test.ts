import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/agents/requirement-agent', () => ({
  runRequirementAgent: vi.fn().mockResolvedValue([
    { title: 'M1', description: 'desc', checklist: [], payoutAmount: 1000, dueDate: '2026-04-01', order: 1 },
  ]),
}))
vi.mock('@/lib/agents/qa-agent', () => ({
  runQAAgent: vi.fn().mockResolvedValue({ verdict: 'FULL', score: 92, checklistResults: [], reasoning: 'Good' }),
}))
vi.mock('@/lib/agents/pfi-agent', () => ({
  runPFIAgent: vi.fn().mockResolvedValue({ score: 800, metrics: {}, breakdown: '', totalMilestones: 1 }),
}))
vi.mock('@/lib/prisma', () => ({
  prisma: {
    milestone: {
      createMany: vi.fn(),
      updateMany: vi.fn(),
      update: vi.fn(),
      findMany: vi.fn().mockResolvedValue([]),
    },
    project: {
      update: vi.fn(),
      findUnique: vi.fn().mockResolvedValue({ stripePaymentIntentId: 'pi_test_123' }),
    },
    submission: { update: vi.fn() },
  },
}))
vi.mock('@/lib/agent-logger', () => ({ logAgentStep: vi.fn().mockResolvedValue({}) }))
vi.mock('@/lib/stripe', () => ({ triggerPayout: vi.fn(), triggerRefund: vi.fn() }))

import { handleProjectCreated, handleMilestoneSubmitted, handleProjectSettled } from '@/lib/agents/orchestrator'

describe('Orchestrator', () => {
  it('handleProjectCreated calls RequirementAgent and saves milestones', async () => {
    const { runRequirementAgent } = await import('@/lib/agents/requirement-agent')
    await handleProjectCreated({ projectId: 'p1', brief: 'Build app', totalBudget: 1000, deadline: '2026-04-01' })
    expect(runRequirementAgent).toHaveBeenCalledWith(expect.objectContaining({ projectId: 'p1' }))
  })

  it('handleMilestoneSubmitted calls QAAgent', async () => {
    const { runQAAgent } = await import('@/lib/agents/qa-agent')
    await handleMilestoneSubmitted({
      submissionId: 's1',
      projectId: 'p1',
      milestoneId: 'm1',
      freelancerId: 'u1',
      deliverableUrl: 'https://github.com/a/b',
      deliverableType: 'CODE',
      checklist: [],
      payoutAmount: 500,
    })
    expect(runQAAgent).toHaveBeenCalled()
  })

  it('handleProjectSettled calls PFIAgent', async () => {
    const { runPFIAgent } = await import('@/lib/agents/pfi-agent')
    await handleProjectSettled({ projectId: 'p1', freelancerId: 'u1' })
    expect(runPFIAgent).toHaveBeenCalledWith('u1')
  })
})
