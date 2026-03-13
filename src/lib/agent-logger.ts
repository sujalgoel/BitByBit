import { prisma } from '@/lib/prisma'
type AgentType = 'ORCHESTRATOR' | 'REQUIREMENT' | 'QA' | 'PFI'

export async function logAgentStep({
  agentType,
  message,
  projectId,
  userId,
  input,
  output,
  tokensUsed,
  durationMs,
}: {
  agentType: AgentType
  message: string
  projectId?: string
  userId?: string
  input?: unknown
  output?: unknown
  tokensUsed?: number
  durationMs?: number
}) {
  return prisma.agentLog.create({
    data: {
      agentType,
      message,
      projectId: projectId ?? null,
      userId: userId ?? null,
      input: input ? (input as object) : undefined,
      output: output ? (output as object) : undefined,
      tokensUsed,
      durationMs,
    },
  })
}
