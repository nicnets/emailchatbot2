'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/context/toast'

interface TemplateFormProps {
  campaignId: string
  initialData?: {
    id?: string
    name: string
    triggerDescription: string
    body: string
    sortOrder: number
    isActive: boolean
  }
  mode: 'create' | 'edit'
}

export default function TemplateForm({ campaignId, initialData, mode }: TemplateFormProps) {
  const router = useRouter()
  const { showToast } = useToast()
  const [name, setName] = useState(initialData?.name ?? '')
  const [triggerDescription, setTriggerDescription] = useState(
    initialData?.triggerDescription ?? ''
  )
  const [body, setBody] = useState(initialData?.body ?? '')
  const [sortOrder, setSortOrder] = useState(initialData?.sortOrder ?? 0)
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url =
        mode === 'edit' && initialData?.id
          ? `/api/campaigns/${campaignId}/templates/${initialData.id}`
          : `/api/campaigns/${campaignId}/templates`

      const response = await fetch(url, {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, triggerDescription, body, sortOrder, isActive }),
      })

      if (!response.ok) {
        const data = await response.json() as { error: string }
        setError(data.error || 'Something went wrong')
        return
      }

      showToast(
        mode === 'edit' ? 'Template updated.' : 'Template created.',
        'success'
      )
      router.push(`/admin/campaigns/${campaignId}`)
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
          Template Name <span className="text-red-500">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="e.g. Pricing Enquiry Response"
        />
      </div>

      <div>
        <label htmlFor="triggerDescription" className="block text-sm font-medium text-gray-700 mb-1">
          Trigger Description <span className="text-red-500">*</span>
        </label>
        <textarea
          id="triggerDescription"
          value={triggerDescription}
          onChange={(e) => setTriggerDescription(e.target.value)}
          required
          rows={2}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Plain English: when should this template be used?"
        />
        <p className="mt-1 text-xs text-gray-500">
          Plain English description of when this template should be used, e.g. &quot;when the prospect asks for pricing information&quot;
        </p>
      </div>

      <div>
        <label htmlFor="body" className="block text-sm font-medium text-gray-700 mb-1">
          Template Body <span className="text-red-500">*</span>
        </label>
        <textarea
          id="body"
          value={body}
          onChange={(e) => setBody(e.target.value)}
          required
          rows={10}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          placeholder="Hi [FIRST NAME],&#10;&#10;Thank you for your enquiry about [PRODUCT/SERVICE].&#10;&#10;[YOUR RESPONSE]&#10;&#10;Best regards,&#10;[Your Name]"
        />
        <p className="mt-1 text-xs text-gray-500">
          Use [PLACEHOLDER] for parts the AI should fill in
        </p>
      </div>

      <div>
        <label htmlFor="sortOrder" className="block text-sm font-medium text-gray-700 mb-1">
          Sort Order
        </label>
        <input
          id="sortOrder"
          type="number"
          value={sortOrder}
          onChange={(e) => setSortOrder(Number(e.target.value))}
          min={0}
          className="w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <p className="mt-1 text-xs text-gray-500">Lower numbers appear first</p>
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
          Active (used in AI generation)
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
          {loading ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Template'}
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
