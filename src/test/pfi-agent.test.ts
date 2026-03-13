import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    submission: { findMany: vi.fn() },
    milestone: { findMany: vi.fn() },
    user: { update: vi.fn() },
  },
}))
vi.mock('@/lib/agent-logger', () => ({ logAgentStep: vi.fn().mockResolvedValue({}) }))

import { calculatePFI } from '@/lib/agents/pfi-agent'

describe('PFI calculation', () => {
  it('computes correct PFI from perfect metrics', () => {
    const pfi = calculatePFI({
      avgQAScore: 1.0,
      deadlineAdherenceRate: 1.0,
      completionRate: 1.0,
      disputeFreeRate: 1.0,
    })
    expect(pfi).toBe(1000)
  })

  it('computes correct PFI from zero metrics', () => {
    const pfi = calculatePFI({
      avgQAScore: 0,
      deadlineAdherenceRate: 0,
      completionRate: 0,
      disputeFreeRate: 0,
    })
    expect(pfi).toBe(0)
  })

  it('computes correct PFI from mixed metrics', () => {
    const pfi = calculatePFI({
      avgQAScore: 0.9,
      deadlineAdherenceRate: 0.8,
      completionRate: 1.0,
      disputeFreeRate: 1.0,
    })
    expect(pfi).toBe(900)
  })
})
