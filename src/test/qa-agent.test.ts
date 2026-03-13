import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

vi.mock('@/lib/groq', () => ({
  groq: { chat: { completions: { create: vi.fn() } } },
  GROQ_MODEL: 'llama-3.3-70b-versatile',
}))
vi.mock('@/lib/agent-logger', () => ({ logAgentStep: vi.fn().mockResolvedValue({}) }))

import { runQAAgent } from '@/lib/agents/qa-agent'
import { groq } from '@/lib/groq'

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
    ok: false,
    status: 403,
    text: async () => '(mocked — not accessible)',
  }))
})
afterEach(() => { vi.unstubAllGlobals() })

describe('QAAgent', () => {
  it('returns FULL verdict when score >= 85', async () => {
    vi.mocked(groq.chat.completions.create).mockResolvedValue({
      choices: [{
        message: {
          tool_calls: [{
            function: {
              name: 'score_submission',
              arguments: JSON.stringify({
                checklistResults: [
                  { item: 'Auth implemented', score: 0.95, reasoning: 'Found JWT middleware' },
                  { item: 'Tests written', score: 0.9, reasoning: 'Test files present' },
                ],
                overallScore: 92,
                reasoning: 'Excellent work overall',
              }),
            },
          }],
        },
      }],
      usage: { total_tokens: 300 },
    } as never)

    const result = await runQAAgent({
      submissionId: 'sub-1',
      projectId: 'proj-1',
      milestoneId: 'ms-1',
      deliverableUrl: 'https://github.com/user/repo',
      deliverableType: 'CODE',
      checklist: [
        { item: 'Auth implemented', required: true, weight: 0.5 },
        { item: 'Tests written', required: true, weight: 0.5 },
      ],
    })

    expect(result.verdict).toBe('FULL')
    expect(result.score).toBe(92)
  })

  it('returns PARTIAL verdict when score is 50-84', async () => {
    vi.mocked(groq.chat.completions.create).mockResolvedValue({
      choices: [{
        message: {
          tool_calls: [{
            function: {
              name: 'score_submission',
              arguments: JSON.stringify({
                checklistResults: [],
                overallScore: 70,
                reasoning: 'Partially complete',
              }),
            },
          }],
        },
      }],
      usage: { total_tokens: 200 },
    } as never)

    const result = await runQAAgent({
      submissionId: 'sub-2',
      projectId: 'proj-1',
      milestoneId: 'ms-1',
      deliverableUrl: 'https://docs.google.com/doc/123',
      deliverableType: 'CONTENT',
      checklist: [{ item: 'Article written', required: true, weight: 1.0 }],
    })

    expect(result.verdict).toBe('PARTIAL')
  })

  it('returns UNMET verdict when score < 50', async () => {
    vi.mocked(groq.chat.completions.create).mockResolvedValue({
      choices: [{
        message: {
          tool_calls: [{
            function: {
              name: 'score_submission',
              arguments: JSON.stringify({
                checklistResults: [],
                overallScore: 30,
                reasoning: 'Insufficient work',
              }),
            },
          }],
        },
      }],
      usage: { total_tokens: 150 },
    } as never)

    const result = await runQAAgent({
      submissionId: 'sub-3',
      projectId: 'proj-1',
      milestoneId: 'ms-1',
      deliverableUrl: 'https://figma.com/file/abc',
      deliverableType: 'DESIGN',
      checklist: [{ item: 'Mockups complete', required: true, weight: 1.0 }],
    })

    expect(result.verdict).toBe('UNMET')
  })
})
