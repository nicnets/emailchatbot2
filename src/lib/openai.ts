import OpenAI from 'openai'
import { getConfig } from '@/lib/config'

export async function getOpenAIClient(): Promise<OpenAI> {
  const apiKey = await getConfig('OPENAI_API_KEY')
  if (!apiKey) {
    throw new Error('OpenAI API key is not configured. Please set it in Admin → Settings.')
  }
  return new OpenAI({ apiKey })
}
