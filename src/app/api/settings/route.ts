import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getConfig, setConfig } from '@/lib/config'

const ALLOWED_KEYS = ['OPENAI_API_KEY'] as const

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const openaiKey = await getConfig('OPENAI_API_KEY')
  return NextResponse.json({
    OPENAI_API_KEY: openaiKey ? `${openaiKey.slice(0, 7)}${'•'.repeat(20)}` : '',
    hasOpenAIKey: !!openaiKey,
  })
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let body: Record<string, string>
  try {
    body = await request.json() as Record<string, string>
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  for (const key of ALLOWED_KEYS) {
    if (key in body && typeof body[key] === 'string' && body[key].trim()) {
      await setConfig(key, body[key].trim())
    }
  }

  return NextResponse.json({ ok: true })
}
