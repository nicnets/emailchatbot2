import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const campaigns = await prisma.campaign.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { templates: true } },
    },
  })

  return NextResponse.json(campaigns)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const body = await request.json() as {
    name?: string
    description?: string
    isActive?: boolean
    senderName?: string
    emailSignature?: string
    aiInstructions?: string
  }
  const { name, description, isActive, senderName, emailSignature, aiInstructions } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }

  const campaign = await prisma.campaign.create({
    data: {
      name: name.trim(),
      description: description?.trim() || null,
      isActive: isActive ?? true,
      senderName: senderName?.trim() || null,
      emailSignature: emailSignature?.trim() || null,
      aiInstructions: aiInstructions?.trim() || null,
    },
  })

  return NextResponse.json(campaign, { status: 201 })
}
