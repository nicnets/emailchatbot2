import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import TemplateForm from '@/components/admin/TemplateForm'

export default async function EditTemplatePage({
  params,
}: {
  params: Promise<{ id: string; tid: string }>
}) {
  const { id, tid } = await params

  const [campaign, template] = await Promise.all([
    prisma.campaign.findUnique({ where: { id } }),
    prisma.emailTemplate.findUnique({ where: { id: tid } }),
  ])

  if (!campaign || !template) notFound()

  return (
    <div className="p-8">
      <div className="mb-6">
        <p className="text-sm text-gray-500 mb-1">{campaign.name}</p>
        <h1 className="text-2xl font-bold text-gray-900">Edit Template</h1>
      </div>
      <TemplateForm
        mode="edit"
        campaignId={id}
        initialData={{
          id: template.id,
          name: template.name,
          triggerDescription: template.triggerDescription,
          body: template.body,
          sortOrder: template.sortOrder,
          isActive: template.isActive,
        }}
      />
    </div>
  )
}
