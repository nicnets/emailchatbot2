import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: 'Unauthorised' }, { status: 401 })
  }

  const { tid } = await params
  const template = await prisma.emailTemplate.findUnique({ where: { id: tid } })

  if (!template) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  return NextResponse.json(template)
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { tid } = await params
  const body = await request.json() as {
    name?: string
    triggerDescription?: string
    body?: string
    sortOrder?: number
    isActive?: boolean
  }

  const template = await prisma.emailTemplate.update({
    where: { id: tid },
    data: {
      ...(body.name !== undefined && { name: body.name.trim() }),
      ...(body.triggerDescription !== undefined && {
        triggerDescription: body.triggerDescription.trim(),
      }),
      ...(body.body !== undefined && { body: body.body.trim() }),
      ...(body.sortOrder !== undefined && { sortOrder: body.sortOrder }),
      ...(body.isActive !== undefined && { isActive: body.isActive }),
    },
  })

  return NextResponse.json(template)
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string; tid: string }> }
) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { tid } = await params
  await prisma.emailTemplate.delete({ where: { id: tid } })

  return new NextResponse(null, { status: 204 })
}
