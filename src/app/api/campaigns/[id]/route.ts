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

  const { id } = await params
  const campaign = await prisma.campaign.findUnique({
    where: { id },
    include: {
      templates: {
        orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
      },
    },
  })

  if (!campaign) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(campaign)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const body = await request.json() as {
    name?: string
    description?: string
    isActive?: boolean
    senderName?: string
    emailSignature?: string
    aiInstructions?: string
  }
  const { name, description, isActive, senderName, emailSignature, aiInstructions } = body

  const campaign = await prisma.campaign.update({
    where: { id },
    data: {
      ...(name !== undefined && { name: name.trim() }),
      ...(description !== undefined && { description: description?.trim() || null }),
      ...(isActive !== undefined && { isActive }),
      ...(senderName !== undefined && { senderName: senderName?.trim() || null }),
      ...(emailSignature !== undefined && { emailSignature: emailSignature?.trim() || null }),
      ...(aiInstructions !== undefined && { aiInstructions: aiInstructions?.trim() || null }),
    },
  })

  return NextResponse.json(campaign)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  await prisma.campaign.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
