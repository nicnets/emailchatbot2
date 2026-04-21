interface Template {
  id: string
  name: string
  triggerDescription: string
  body: string
}

interface Campaign {
  name: string
  description: string | null
  senderName: string | null
  emailSignature: string | null
  aiInstructions: string | null
}

interface KnowledgeBaseEntry {
  title: string
  content: string
}

interface PromptResult {
  systemPrompt: string
  userMessage: string
}

export function buildPrompt(
  campaign: Campaign,
  templates: Template[],
  inboundEmail: string,
  knowledgeBase: KnowledgeBaseEntry[] = []
): PromptResult {
  const kbSection =
    knowledgeBase.length > 0
      ? `\n\nCompany Knowledge Base:\n${knowledgeBase
          .map((kb) => `### ${kb.title}\n${kb.content}`)
          .join('\n\n')}`
      : ''

  const systemPrompt = `You are a professional B2B sales assistant. Draft personalised email replies on behalf of a UK-based sales team.
Always use British English. For meeting scheduling, reference UK business hours (9am–5:30pm GMT/BST),
say "diary" not "calendar". Respond ONLY with valid JSON — no markdown, no prose outside JSON.${kbSection}`

  const templateList = templates
    .map(
      (t) => `ID: ${t.id}
Name: ${t.name}
Use when: ${t.triggerDescription}
Body:
${t.body}
---`
    )
    .join('\n\n')

  const signOffInstruction = campaign.senderName
    ? `sign off with ${campaign.senderName}`
    : `sign off with [Your Name]`

  const signatureBlock = campaign.emailSignature
    ? `\nAfter the sign-off, append this exact email signature:\n${campaign.emailSignature}`
    : ''

  const campaignInstructions = campaign.aiInstructions
    ? `\nCampaign-specific instructions:\n${campaign.aiInstructions}`
    : ''

  const userMessage = `Campaign: ${campaign.name}${campaign.description ? ` — ${campaign.description}` : ''}${campaignInstructions}

Available templates:
${templateList}

Inbound email:
${inboundEmail}

Instructions:
1. Identify sender intent (e.g. "Meeting request", "Pricing enquiry", "Interested lead")
2. Select best matching template by its trigger description
3. Fine-tune it: use sender's name, mirror their specific mention of products/services, acknowledge any proposed times, remove inapplicable placeholders
4. ${signOffInstruction}${signatureBlock}
5. Return ONLY this JSON:
{
  "detectedScenario": "...",
  "selectedTemplateId": "...",
  "reasoning": "...",
  "draftResponse": "complete email body"
}`

  return { systemPrompt, userMessage }
}
