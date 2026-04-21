'use client'

import { useState } from 'react'
import { Copy, Check, X } from 'lucide-react'

interface ResponsePanelProps {
  detectedScenario: string
  reasoning: string
  draftResponse: string
  onClear: () => void
}

export default function ResponsePanel({
  detectedScenario,
  reasoning,
  draftResponse,
  onClear,
}: ResponsePanelProps) {
  const [editedResponse, setEditedResponse] = useState(draftResponse)
  const [copied, setCopied] = useState(false)
  const [showReasoning, setShowReasoning] = useState(false)

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(editedResponse)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback for browsers without clipboard API
      const textarea = document.createElement('textarea')
      textarea.value = editedResponse
      document.body.appendChild(textarea)
      textarea.select()
      document.execCommand('copy')
      document.body.removeChild(textarea)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header with scenario badge */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
              {detectedScenario}
            </span>
            <button
              onClick={() => setShowReasoning(!showReasoning)}
              className="text-xs text-gray-500 hover:text-gray-700 underline"
            >
              {showReasoning ? 'Hide reasoning' : 'Show reasoning'}
            </button>
          </div>
          {showReasoning && (
            <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-md text-sm text-amber-800">
              {reasoning}
            </div>
          )}
        </div>
        <button
          onClick={onClear}
          className="text-gray-400 hover:text-gray-600 transition-colors"
          title="Clear"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Editable draft response */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Draft Response
          <span className="ml-2 text-xs font-normal text-gray-500">(editable)</span>
        </label>
        <textarea
          value={editedResponse}
          onChange={(e) => setEditedResponse(e.target.value)}
          rows={16}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-y font-mono text-sm"
        />
      </div>

      {/* Copy button */}
      <button
        onClick={handleCopy}
        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-green-600" />
            <span className="text-green-600">Copied to Clipboard</span>
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copy to Clipboard
          </>
        )}
      </button>
    </div>
  )
}
