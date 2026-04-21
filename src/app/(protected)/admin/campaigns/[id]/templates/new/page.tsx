import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import TemplateForm from '@/components/admin/TemplateForm'

export default async function NewTemplatePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params

  const campaign = await prisma.campaign.findUnique({ where: { id } })
  if (!campaign) notFound()

  return (
    <div className="p-8">
      <div className="mb-6">
        <p className="text-sm text-gray-500 mb-1">{campaign.name}</p>
        <h1 className="text-2xl font-bold text-gray-900">New Template</h1>
        <p className="text-gray-500 mt-1">Add a response template to this campaign</p>
      </div>
      <TemplateForm mode="create" campaignId={id} />
    </div>
  )
}
