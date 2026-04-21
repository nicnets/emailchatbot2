'use client'

interface EmailInputPanelProps {
  value: string
  onChange: (value: string) => void
  disabled?: boolean
}

export default function EmailInputPanel({ value, onChange, disabled }: EmailInputPanelProps) {
  return (
    <div>
      <label htmlFor="emailInput" className="block text-sm font-medium text-gray-700 mb-1">
        Inbound Email
      </label>
      <textarea
        id="emailInput"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled}
        rows={12}
        placeholder="Paste the inbound email here..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none font-mono text-sm disabled:opacity-50 disabled:cursor-not-allowed"
      />
      {value.trim() && (
        <p className="mt-1 text-xs text-gray-400">
          {value.trim().split(/\s+/).length} words
        </p>
      )}
    </div>
  )
}
