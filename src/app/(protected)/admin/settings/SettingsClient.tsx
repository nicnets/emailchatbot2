'use client'

import { useState } from 'react'
import { Eye, EyeOff, Save } from 'lucide-react'

interface SettingsClientProps {
  hasOpenAIKey: boolean
}

export default function SettingsClient({ hasOpenAIKey }: SettingsClientProps) {
  const [apiKey, setApiKey] = useState('')
  const [showKey, setShowKey] = useState(false)
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [error, setError] = useState('')

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    if (!apiKey.trim()) return

    setStatus('saving')
    setError('')

    try {
      const res = await fetch('/api/settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ OPENAI_API_KEY: apiKey }),
      })
      if (!res.ok) throw new Error('Failed to save')
      setStatus('saved')
      setApiKey('')
      setTimeout(() => setStatus('idle'), 3000)
    } catch {
      setStatus('error')
      setError('Failed to save. Please try again.')
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-1">OpenAI API Key</h2>
        <p className="text-sm text-gray-500 mb-4">
          Used for AI email response generation. Get your key at{' '}
          <span className="font-mono text-gray-700">platform.openai.com</span>.
        </p>

        <div className="flex items-center gap-2 mb-4 p-3 rounded-md bg-gray-50 border border-gray-200">
          <span className="text-sm text-gray-600">Status:</span>
          {hasOpenAIKey ? (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
              Configured
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
              Not set
            </span>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {hasOpenAIKey ? 'Replace API Key' : 'Set API Key'}
            </label>
            <div className="relative">
              <input
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
                className="w-full px-3 py-2 pr-10 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
              >
                {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <button
            type="submit"
            disabled={!apiKey.trim() || status === 'saving'}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Save className="h-4 w-4" />
            {status === 'saving' ? 'Saving...' : status === 'saved' ? 'Saved!' : 'Save Key'}
          </button>
        </form>
      </div>
    </div>
  )
}
