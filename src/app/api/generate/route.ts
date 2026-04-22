import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { getOpenAIClient } from '@/lib/openai'
import { buildPrompt } from '@/lib/prompt-builder'

interface GenerateRequestBody {
  campaignId: string
  inboundEmail: string
}

interface AIResponse {
  detectedScenario: string
  selectedTemplateId: string
  reasoning: string
  draftResponse: string
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  let body: GenerateRequestBody
  try {
    body = await request.json() as GenerateRequestBody
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { campaignId, inboundEmail } = body

  if (!campaignId?.trim()) {
    return NextResponse.json({ error: 'campaignId is required' }, { status: 400 })
  }
  if (!inboundEmail?.trim()) {
    return NextResponse.json({ error: 'inboundEmail is required' }, { status: 400 })
  }

  const [campaign, knowledgeBase] = await Promise.all([
    prisma.campaign.findUnique({
      where: { id: campaignId },
      include: {
        templates: {
          where: { isActive: true },
          orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
        },
      },
    }),
    prisma.knowledgeBase.findMany({
      where: {
        OR: [
          { isGlobal: true },
          { campaigns: { some: { campaignId } } },
        ],
      },
      orderBy: { createdAt: 'asc' },
    }),
  ])

  if (!campaign) {
    return NextResponse.json({ error: 'Campaign not found' }, { status: 404 })
  }
  if (!campaign.isActive) {
    return NextResponse.json({ error: 'Campaign is not active' }, { status: 400 })
  }
  if (campaign.templates.length === 0) {
    return NextResponse.json(
      { error: 'Campaign has no active templates' },
      { status: 400 }
    )
  }

  const { systemPrompt, userMessage } = buildPrompt(
    campaign,
    campaign.templates,
    inboundEmail,
    knowledgeBase
  )

  let rawContent: string
  try {
    const openai = await getOpenAIClient()
    const response = await openai.chat.completions.create(
      {
        model: 'gpt-4o',
        max_tokens: 1500,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage },
        ],
        response_format: { type: 'json_object' },
      },
      { timeout: 80_000 }
    )
    rawContent = response.choices[0]?.message?.content ?? ''
  } catch (err) {
    const message = err instanceof Error ? err.message : 'AI generation failed'
    const isConfig = message.includes('not configured')
    console.error('OpenAI error:', err)
    return NextResponse.json({ error: message }, { status: isConfig ? 400 : 502 })
  }

  const cleaned = rawContent
    .replace(/^```(?:json)?\s*/i, '')
    .replace(/\s*```$/, '')
    .trim()

  let parsed: AIResponse
  try {
    parsed = JSON.parse(cleaned) as AIResponse
  } catch {
    console.error('Failed to parse AI response:', rawContent)
    return NextResponse.json({ error: 'Failed to parse AI response' }, { status: 502 })
  }

  try {
    await prisma.emailSession.create({
      data: {
        userId: session.user.id,
        campaignId,
        inboundEmail,
        detectedScenario: parsed.detectedScenario,
        selectedTemplate: parsed.selectedTemplateId,
        generatedResponse: parsed.draftResponse,
      },
    })
  } catch (err) {
    console.error('Failed to save EmailSession:', err)
  }

  return NextResponse.json({
    detectedScenario: parsed.detectedScenario,
    reasoning: parsed.reasoning,
    draftResponse: parsed.draftResponse,
    selectedTemplateId: parsed.selectedTemplateId,
  })
}
