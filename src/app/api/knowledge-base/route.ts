import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const entries = await prisma.knowledgeBase.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, title: true, fileName: true, fileType: true, createdAt: true, updatedAt: true },
  })

  return NextResponse.json(entries)
}

export async function POST(request: Request) {
  const session = await auth()
  if (!session?.user || session.user.role !== 'ADMIN') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'Invalid form data' }, { status: 400 })
  }

  const title = (formData.get('title') as string | null)?.trim()
  const file = formData.get('file') as File | null

  if (!title) {
    return NextResponse.json({ error: 'Title is required' }, { status: 400 })
  }
  if (!file) {
    return NextResponse.json({ error: 'File is required' }, { status: 400 })
  }

  const fileName = file.name
  const ext = fileName.split('.').pop()?.toLowerCase() ?? ''

  let content: string

  if (ext === 'txt') {
    content = await file.text()
  } else if (ext === 'pdf') {
    const { default: pdfParse } = await import('pdf-parse')
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await pdfParse(buffer)
    content = result.text
  } else if (ext === 'docx') {
    const mammoth = await import('mammoth')
    const buffer = Buffer.from(await file.arrayBuffer())
    const result = await mammoth.extractRawText({ buffer })
    content = result.value
  } else {
    return NextResponse.json(
      { error: 'Unsupported file type. Please upload .txt, .pdf, or .docx' },
      { status: 400 }
    )
  }

  const entry = await prisma.knowledgeBase.create({
    data: { title, content, fileName, fileType: ext },
  })

  return NextResponse.json(entry, { status: 201 })
}
