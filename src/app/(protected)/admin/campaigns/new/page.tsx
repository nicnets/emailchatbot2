import CampaignForm from '@/components/admin/CampaignForm'

export default function NewCampaignPage() {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New Campaign</h1>
        <p className="text-gray-500 mt-1">Create a new email response campaign</p>
      </div>
      <CampaignForm mode="create" />
    </div>
  )
}
