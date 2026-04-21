'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/context/toast'

interface CampaignFormProps {
  initialData?: {
    id?: string
    name: string
    description: string | null
    isActive: boolean
    senderName: string | null
    emailSignature: string | null
    aiInstructions: string | null
  }
  mode: 'create' | 'edit'
}

export default function CampaignForm({ initialData, mode }: CampaignFormProps) {
  const router = useRouter()
  const { showToast } = useToast()
  const [name, setName] = useState(initialData?.name ?? '')
  const [description, setDescription] = useState(initialData?.description ?? '')
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true)
  const [senderName, setSenderName] = useState(initialData?.senderName ?? '')
  const [emailSignature, setEmailSignature] = useState(initialData?.emailSignature ?? '')
  const [aiInstructions, setAiInstructions] = useState(initialData?.aiInstructions ?? '')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url =
        mode === 'edit' && initialData?.id
          ? `/api/campaigns/${initialData.id}`
          : '/api/campaigns'

      const response = await fetch(url, {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          description,
          isActive,
          senderName,
          emailSignature,
          aiInstructions,
        }),
      })

      if (!response.ok) {
        const data = await response.json() as { error: string }
        setError(data.error || 'Something went wrong')
        return
      }

      showToast(
        mode === 'edit' ? 'Campaign updated.' : 'Campaign created.',
        'success'
      )
      router.push('/admin/campaigns')
      router.refresh()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-2xl">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
          Campaign Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. UK Enterprise Outreach"
        />
      </div>

      <div>
        <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">
          Description
        </label>
        <textarea
          id="description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Brief description of this campaign's purpose"
        />
      </div>

      <hr className="border-gray-200" />
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">Email Settings</p>

      <div>
        <label htmlFor="senderName" className="block text-sm font-medium text-gray-700 mb-1">
          Sender Name
        </label>
        <input
          id="senderName"
          type="text"
          value={senderName}
          onChange={(e) => setSenderName(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. James Carter"
        />
        <p className="text-xs text-gray-400 mt-1">The name the AI will use when signing off emails.</p>
      </div>

      <div>
        <label htmlFor="emailSignature" className="block text-sm font-medium text-gray-700 mb-1">
          Email Signature
        </label>
        <textarea
          id="emailSignature"
          value={emailSignature}
          onChange={(e) => setEmailSignature(e.target.value)}
          rows={5}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          placeholder={"James Carter\nSales Manager | Acme Ltd\nT: 020 7946 0000\nwww.acme.co.uk"}
        />
        <p className="text-xs text-gray-400 mt-1">Appended verbatim after the sign-off on every generated email.</p>
      </div>

      <hr className="border-gray-200" />
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">AI Instructions</p>

      <div>
        <label htmlFor="aiInstructions" className="block text-sm font-medium text-gray-700 mb-1">
          Campaign Instructions
        </label>
        <textarea
          id="aiInstructions"
          value={aiInstructions}
          onChange={(e) => setAiInstructions(e.target.value)}
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={"e.g. Always mention our 30-day free trial.\nIf the prospect asks about pricing, refer them to our enterprise plan.\nKeep responses concise — no more than three paragraphs."}
        />
        <p className="text-xs text-gray-400 mt-1">These instructions are given to the AI for every email generated under this campaign.</p>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="isActive"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
        />
        <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
          Active (visible to users)
        </label>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
          {error}
        </div>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Campaign'}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md font-medium hover:bg-gray-50 transition-colors"
        >
          Cancel
        </button>
      </div>
    </form>
  )
}
