import { describe, it, expect, vi } from 'vitest'

vi.mock('@/lib/prisma', () => ({
  prisma: {
    agentLog: {
      create: vi.fn().mockResolvedValue({ id: 'log-1', message: 'test' }),
    },
  },
}))

import { logAgentStep } from '@/lib/agent-logger'
import { prisma } from '@/lib/prisma'

describe('logAgentStep', () => {
  it('calls prisma.agentLog.create with correct data', async () => {
    await logAgentStep({
      agentType: 'ORCHESTRATOR',
      message: 'Dispatching agent',
      projectId: 'proj-1',
    })
    expect(prisma.agentLog.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          agentType: 'ORCHESTRATOR',
          message: 'Dispatching agent',
          projectId: 'proj-1',
        }),
      })
    )
  })
})
