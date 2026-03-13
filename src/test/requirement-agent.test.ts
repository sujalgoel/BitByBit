import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/groq', () => ({
  groq: {
    chat: {
      completions: {
        create: vi.fn(),
      },
    },
  },
  GROQ_MODEL: 'llama-3.3-70b-versatile',
}))

vi.mock('@/lib/agent-logger', () => ({
  logAgentStep: vi.fn().mockResolvedValue({}),
}))

import { runRequirementAgent } from '@/lib/agents/requirement-agent'
import { groq } from '@/lib/groq'

const mockMilestones = [
  {
    title: 'UI Design',
    description: 'Design all screens',
    checklist: [
      { item: 'Homepage design', required: true, weight: 0.5 },
      { item: 'Dashboard design', required: true, weight: 0.5 },
    ],
    payoutAmount: 500,
    dueDate: '2026-04-01',
    order: 1,
  },
]

describe('RequirementAgent', () => {
  it('returns an array of milestones from the LLM response', async () => {
    vi.mocked(groq.chat.completions.create).mockResolvedValue({
      choices: [
        {
          message: {
            tool_calls: [
              {
                function: {
                  name: 'generate_milestones',
                  arguments: JSON.stringify({ milestones: mockMilestones }),
                },
              },
            ],
          },
        },
      ],
      usage: { total_tokens: 500 },
    } as never)

    const result = await runRequirementAgent({
      projectId: 'proj-1',
      brief: 'Build a landing page',
      totalBudget: 500,
      deadline: '2026-04-01',
    })

    expect(result).toHaveLength(1)
    expect(result[0].title).toBe('UI Design')
    expect(result[0].payoutAmount).toBe(500)
  })
})
