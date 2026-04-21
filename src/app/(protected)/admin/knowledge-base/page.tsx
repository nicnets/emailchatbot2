import { prisma } from '@/lib/prisma'
import KnowledgeBaseClient from './KnowledgeBaseClient'

export default async function KnowledgeBasePage() {
  const entries = await prisma.knowledgeBase.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, title: true, fileName: true, fileType: true, createdAt: true, updatedAt: true },
  })

  return <KnowledgeBaseClient initialEntries={entries} />
}
