import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import CampaignForm from '@/components/admin/CampaignForm'
import Link from 'next/link'
import { Plus } from 'lucide-react'
import DeleteTemplateButton from './DeleteTemplateButton'

export default async function EditCampaignPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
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
    notFound()
  }

  return (
    <div className="p-8 space-y-10">
      {/* Campaign form */}
      <section>
        <div className="mb-5">
          <h1 className="text-2xl font-bold text-gray-900">Edit Campaign</h1>
          <p className="text-gray-500 mt-1">Update campaign details</p>
        </div>
        <CampaignForm
          mode="edit"
          initialData={{
            id: campaign.id,
            name: campaign.name,
            description: campaign.description,
            isActive: campaign.isActive,
            senderName: campaign.senderName,
            emailSignature: campaign.emailSignature,
            aiInstructions: campaign.aiInstructions,
          }}
        />
      </section>

      {/* Templates section */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Templates</h2>
          <Link
            href={`/admin/campaigns/${campaign.id}/templates/new`}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Template
          </Link>
        </div>

        {campaign.templates.length === 0 ? (
          <div className="text-center py-10 bg-white rounded-lg border border-gray-200">
            <p className="text-gray-500 text-sm">No templates yet. Add your first template.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Name
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Use When
                  </th>
                  <th className="px-5 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-5 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {campaign.templates.map((template) => (
                  <tr key={template.id} className="hover:bg-gray-50">
                    <td className="px-5 py-3">
                      <Link
                        href={`/admin/campaigns/${campaign.id}/templates/${template.id}`}
                        className="font-medium text-blue-600 hover:text-blue-800 text-sm"
                      >
                        {template.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-sm text-gray-500 max-w-xs truncate">
                      {template.triggerDescription}
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                          template.isActive
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {template.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/admin/campaigns/${campaign.id}/templates/${template.id}`}
                          className="text-sm text-gray-600 hover:text-gray-900"
                        >
                          Edit
                        </Link>
                        <DeleteTemplateButton
                          campaignId={campaign.id}
                          templateId={template.id}
                          templateName={template.name}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  )
}
