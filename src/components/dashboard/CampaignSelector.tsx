'use client'

interface Campaign {
  id: string
  name: string
  description: string | null
  isActive: boolean
}

interface CampaignSelectorProps {
  campaigns: Campaign[]
  selectedId: string
  onChange: (id: string) => void
  disabled?: boolean
}

export default function CampaignSelector({
  campaigns,
  selectedId,
  onChange,
  disabled,
}: CampaignSelectorProps) {
  const active = campaigns.filter((c) => c.isActive)

  return (
    <div>
      <label htmlFor="campaign" className="block text-sm font-medium text-gray-700 mb-1">
        Campaign
      </label>
      <select
        id="campaign"
        value={selectedId}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <option value="">Select a campaign...</option>
        {active.map((campaign) => (
          <option key={campaign.id} value={campaign.id}>
            {campaign.name}
            {campaign.description ? ` — ${campaign.description}` : ''}
          </option>
        ))}
      </select>
      {active.length === 0 && (
        <p className="mt-1 text-xs text-amber-600">
          No active campaigns. Ask your admin to set one up.
        </p>
      )}
    </div>
  )
}
