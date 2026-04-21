'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'

interface Props {
  id: string
  isActive: boolean
  isSelf: boolean
}

export default function ToggleUserButton({ id, isActive, isSelf }: Props) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  if (isSelf) return null

  async function handleToggle() {
    setLoading(true)
    try {
      await fetch(`/api/users/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive: !isActive }),
      })
      router.refresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className="text-sm text-gray-600 hover:text-gray-900 disabled:opacity-50"
    >
      {loading ? '...' : isActive ? 'Deactivate' : 'Activate'}
    </button>
  )
}
