import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const { id: campaignId } = await params
  const templates = await prisma.emailTemplate.findMany({
    where: { campaignId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
  })

  return NextResponse.json(templates)
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id: campaignId } = await params
  const body = await request.json() as {
    name?: string
    triggerDescription?: string
    body?: string
    sortOrder?: number
    isActive?: boolean
  }
  const { name, triggerDescription, body: templateBody, sortOrder, isActive } = body

  if (!name?.trim()) {
    return NextResponse.json({ error: 'Name is required' }, { status: 400 })
  }
  if (!triggerDescription?.trim()) {
    return NextResponse.json({ error: 'Trigger description is required' }, { status: 400 })
  }
  if (!templateBody?.trim()) {
    return NextResponse.json({ error: 'Body is required' }, { status: 400 })
  }

  const template = await prisma.emailTemplate.create({
    data: {
      campaignId,
      name: name.trim(),
      triggerDescription: triggerDescription.trim(),
      body: templateBody.trim(),
      sortOrder: sortOrder ?? 0,
      isActive: isActive ?? true,
    },
  })

  return NextResponse.json(template, { status: 201 })
}
