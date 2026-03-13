import { groq, GROQ_MODEL } from '@/lib/groq'
import { logAgentStep } from '@/lib/agent-logger'

export type QAVerdict = 'FULL' | 'PARTIAL' | 'UNMET'

export interface QAResult {
  verdict: QAVerdict
  score: number
  checklistResults: { item: string; score: number; reasoning: string }[]
  reasoning: string
}

async function fetchDeliverableContent(url: string, type: string): Promise<string> {
  try {
    if (type === 'CODE' && url.includes('github.com')) {
      const match = url.match(/github\.com\/([^/]+)\/([^/]+)/)
      if (!match) return `GitHub URL provided: ${url}`
      const [, owner, repo] = match
      const cleanRepo = repo.replace(/\.git$/, '')

      const [readmeRes, contentsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${owner}/${cleanRepo}/readme`, {
          headers: { Accept: 'application/vnd.github.v3.raw' },
        }),
        fetch(`https://api.github.com/repos/${owner}/${cleanRepo}/contents/`),
      ])

      const readme = readmeRes.ok ? await readmeRes.text() : '(no README)'
      const contents = contentsRes.ok
        ? (await contentsRes.json() as { name: string; type: string }[])
            .map((f) => `${f.type}: ${f.name}`)
            .join('\n')
        : '(could not fetch file tree)'

      return `=== README ===\n${readme}\n\n=== FILE TREE ===\n${contents}`
    }

    const res = await fetch(url)
    if (!res.ok) return `(URL returned ${res.status} — ask freelancer to make it public)`
    const text = await res.text()
    return text.slice(0, 8000)
  } catch {
    return `(failed to fetch URL — ask freelancer to ensure it is publicly accessible)`
  }
}

const tools = [
  {
    type: 'function' as const,
    function: {
      name: 'score_submission',
      description: 'Score a freelancer submission against the milestone checklist',
      parameters: {
        type: 'object',
        properties: {
          checklistResults: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                item: { type: 'string' },
                score: { type: 'number', description: '0.0 to 1.0' },
                reasoning: { type: 'string' },
              },
              required: ['item', 'score', 'reasoning'],
            },
          },
          overallScore: { type: 'number', description: '0 to 100' },
          reasoning: { type: 'string' },
        },
        required: ['checklistResults', 'overallScore', 'reasoning'],
      },
    },
  },
]

function verdictFromScore(score: number): QAVerdict {
  if (score >= 85) return 'FULL'
  if (score >= 50) return 'PARTIAL'
  return 'UNMET'
}

export async function runQAAgent({
  submissionId,
  projectId,
  milestoneId,
  deliverableUrl,
  deliverableType,
  checklist,
}: {
  submissionId: string
  projectId: string
  milestoneId: string
  deliverableUrl: string
  deliverableType: string
  checklist: { item: string; required: boolean; weight: number }[]
}): Promise<QAResult> {
  const start = Date.now()

  await logAgentStep({
    agentType: 'QA',
    message: `Fetching deliverable content (${deliverableType})`,
    projectId,
    input: { deliverableUrl, deliverableType },
  })

  const content = await fetchDeliverableContent(deliverableUrl, deliverableType)

  await logAgentStep({
    agentType: 'QA',
    message: `Scoring ${checklist.length} checklist items`,
    projectId,
  })

  const checklistText = checklist
    .map((c) => `- ${c.item} (weight: ${c.weight}, required: ${c.required})`)
    .join('\n')

  const prompt = `You are a senior QA engineer evaluating a freelancer's submitted work.

Deliverable Type: ${deliverableType}
Deliverable URL: ${deliverableUrl}

=== FETCHED CONTENT ===
${content}

=== MILESTONE CHECKLIST ===
${checklistText}

Evaluate the submission against each checklist item. Score each item from 0.0 to 1.0 based on evidence in the fetched content. Calculate an overallScore (0-100) as weighted sum × 100. Be strict but fair.

Call score_submission with your evaluation.`

  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [{ role: 'user', content: prompt }],
    tools,
    tool_choice: { type: 'function', function: { name: 'score_submission' } },
  })

  const toolCall = response.choices[0]?.message?.tool_calls?.[0]
  if (!toolCall) throw new Error('QAAgent: no tool call returned')

  const { checklistResults, overallScore, reasoning } = JSON.parse(
    toolCall.function.arguments
  ) as {
    checklistResults: { item: string; score: number; reasoning: string }[]
    overallScore: number
    reasoning: string
  }

  const verdict = verdictFromScore(overallScore)

  await logAgentStep({
    agentType: 'QA',
    message: `Verdict: ${verdict} (score: ${overallScore})`,
    projectId,
    output: { verdict, overallScore, reasoning },
    tokensUsed: response.usage?.total_tokens,
    durationMs: Date.now() - start,
  })

  return { verdict, score: overallScore, checklistResults, reasoning }
}
