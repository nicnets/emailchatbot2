'use client'

import { useState } from 'react'
import CampaignSelector from '@/components/dashboard/CampaignSelector'
import EmailInputPanel from '@/components/dashboard/EmailInputPanel'
import GenerateButton from '@/components/dashboard/GenerateButton'
import ResponsePanel from '@/components/dashboard/ResponsePanel'

interface Campaign {
  id: string
  name: string
  description: string | null
  isActive: boolean
}

interface GenerateResult {
  detectedScenario: string
  reasoning: string
  draftResponse: string
  selectedTemplateId: string
}

interface DashboardClientProps {
  campaigns: Campaign[]
}

export default function DashboardClient({ campaigns }: DashboardClientProps) {
  const [selectedCampaignId, setSelectedCampaignId] = useState('')
  const [emailText, setEmailText] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<GenerateResult | null>(null)
  const [error, setError] = useState('')

  const canGenerate = selectedCampaignId !== '' && emailText.trim() !== ''

  async function handleGenerate() {
    setError('')
    setResult(null)
    setLoading(true)

    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 90_000)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          campaignId: selectedCampaignId,
          inboundEmail: emailText,
        }),
      })

      if (!response.ok) {
        const data = await response.json() as { error: string }
        setError(data.error || 'Generation failed. Please try again.')
        return
      }

      const data = await response.json() as GenerateResult
      setResult(data)
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') {
        setError('Request timed out. The AI is taking too long — please try again.')
      } else {
        setError('Network error. Please check your connection and try again.')
      }
    } finally {
      clearTimeout(timeout)
      setLoading(false)
    }
  }

  function handleClear() {
    setResult(null)
    setError('')
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Left panel — inputs */}
      <div className="space-y-5">
        <CampaignSelector
          campaigns={campaigns}
          selectedId={selectedCampaignId}
          onChange={setSelectedCampaignId}
          disabled={loading}
        />

        <EmailInputPanel
          value={emailText}
          onChange={setEmailText}
          disabled={loading}
        />

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
            {error}
          </div>
        )}

        <GenerateButton
          onClick={handleGenerate}
          loading={loading}
          disabled={!canGenerate}
        />
      </div>

      {/* Right panel — output */}
      <div>
        {loading && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-500">
            <div className="animate-spin h-8 w-8 border-2 border-blue-600 border-t-transparent rounded-full mb-3" />
            <p className="text-sm">Analysing email and drafting response...</p>
          </div>
        )}

        {!loading && result && (
          <ResponsePanel
            detectedScenario={result.detectedScenario}
            reasoning={result.reasoning}
            draftResponse={result.draftResponse}
            onClear={handleClear}
          />
        )}

        {!loading && !result && (
          <div className="flex flex-col items-center justify-center h-64 text-gray-400 border-2 border-dashed border-gray-200 rounded-lg">
            <p className="text-sm">Your drafted response will appear here</p>
            <p className="text-xs mt-1">Select a campaign and paste an email to get started</p>
          </div>
        )}
      </div>
    </div>
  )
}
