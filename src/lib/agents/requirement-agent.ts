import { groq, GROQ_MODEL } from '@/lib/groq'
import { logAgentStep } from '@/lib/agent-logger'

export interface MilestoneOutput {
  title: string
  description: string
  checklist: { item: string; required: boolean; weight: number }[]
  payoutAmount: number
  dueDate: string
  order: number
}

const tools = [
  {
    type: 'function' as const,
    function: {
      name: 'generate_milestones',
      description: 'Generate structured project milestones from a brief',
      parameters: {
        type: 'object',
        properties: {
          milestones: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                title: { type: 'string' },
                description: { type: 'string' },
                checklist: {
                  type: 'array',
                  items: {
                    type: 'object',
                    properties: {
                      item: { type: 'string' },
                      required: { type: 'boolean' },
                      weight: { type: 'number' },
                    },
                    required: ['item', 'required', 'weight'],
                  },
                },
                payoutAmount: { type: 'number' },
                dueDate: { type: 'string' },
                order: { type: 'number' },
              },
              required: ['title', 'description', 'checklist', 'payoutAmount', 'dueDate', 'order'],
            },
          },
        },
        required: ['milestones'],
      },
    },
  },
]

export async function runRequirementAgent({
  projectId,
  brief,
  totalBudget,
  deadline,
}: {
  projectId: string
  brief: string
  totalBudget: number
  deadline: string
}): Promise<MilestoneOutput[]> {
  const start = Date.now()

  await logAgentStep({
    agentType: 'REQUIREMENT',
    message: `Analyzing project brief (budget: $${totalBudget})`,
    projectId,
    input: { brief, totalBudget, deadline },
  })

  const prompt = `You are a senior project manager. Analyze this freelance project brief and break it into clear, actionable milestones.

Brief: "${brief}"
Total Budget: $${totalBudget}
Final Deadline: ${deadline}

Rules:
- Create 2-5 milestones in logical order
- payoutAmount values must sum exactly to ${totalBudget}
- Each milestone checklist must have weights that sum to 1.0
- dueDate must be before or on ${deadline} in ISO format (YYYY-MM-DD)
- Be specific and measurable in checklist items

Call generate_milestones with your structured output.`

  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [{ role: 'user', content: prompt }],
    tools,
    tool_choice: { type: 'function', function: { name: 'generate_milestones' } },
  })

  const toolCall = response.choices[0]?.message?.tool_calls?.[0]
  if (!toolCall) throw new Error('RequirementAgent: no tool call returned')

  const { milestones } = JSON.parse(toolCall.function.arguments) as { milestones: MilestoneOutput[] }

  await logAgentStep({
    agentType: 'REQUIREMENT',
    message: `Generated ${milestones.length} milestones`,
    projectId,
    output: { milestones },
    tokensUsed: response.usage?.total_tokens,
    durationMs: Date.now() - start,
  })

  return milestones
}
