import { prisma } from '@/lib/prisma'
import DashboardClient from './DashboardClient'

export default async function DashboardPage() {
  const campaigns = await prisma.campaign.findMany({
    where: { isActive: true },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      description: true,
      isActive: true,
    },
  })

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Email Response Tool</h1>
        <p className="text-gray-500 mt-1">
          Select a campaign, paste an inbound email, and get an AI-drafted reply.
        </p>
      </div>
      <DashboardClient campaigns={campaigns} />
    </div>
  )
}
