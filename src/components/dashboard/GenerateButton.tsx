'use client'

import { Sparkles } from 'lucide-react'

interface GenerateButtonProps {
  onClick: () => void
  loading: boolean
  disabled: boolean
}

export default function GenerateButton({ onClick, loading, disabled }: GenerateButtonProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
    >
      <Sparkles className="h-4 w-4" />
      {loading ? 'Analysing & Drafting...' : 'Analyse & Draft'}
    </button>
  )
}
