import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { id } = await params
  const entry = await prisma.knowledgeBase.findUnique({ where: { id } })

  if (!entry) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(entry)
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

  let body: { isGlobal?: boolean; campaignIds?: string[] }
  try {
    body = await request.json() as { isGlobal?: boolean; campaignIds?: string[] }
  } catch {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 })
  }

  const { isGlobal, campaignIds } = body

  const entry = await prisma.$transaction(async (tx) => {
    const updated = await tx.knowledgeBase.update({
      where: { id },
      data: { isGlobal: isGlobal ?? true },
    })

    await tx.campaignKnowledgeBase.deleteMany({ where: { knowledgeBaseId: id } })

    if (!updated.isGlobal && campaignIds && campaignIds.length > 0) {
      await tx.campaignKnowledgeBase.createMany({
        data: campaignIds.map((campaignId) => ({ campaignId, knowledgeBaseId: id })),
      })
    }

    return tx.knowledgeBase.findUnique({
      where: { id },
      include: { campaigns: { select: { campaignId: true, campaign: { select: { name: true } } } } },
    })
  })

  return NextResponse.json(entry)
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
  await prisma.knowledgeBase.delete({ where: { id } })

  return new NextResponse(null, { status: 204 })
}
