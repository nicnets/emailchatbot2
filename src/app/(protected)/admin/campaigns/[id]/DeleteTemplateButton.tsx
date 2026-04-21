'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import ConfirmDialog from '@/components/ui/confirm-dialog'
import { useToast } from '@/context/toast'

interface Props {
  campaignId: string
  templateId: string
  templateName: string
}

export default function DeleteTemplateButton({ campaignId, templateId, templateName }: Props) {
  const router = useRouter()
  const { showToast } = useToast()
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading] = useState(false)

  async function handleConfirm() {
    setShowConfirm(false)
    setLoading(true)
    try {
      const res = await fetch(`/api/campaigns/${campaignId}/templates/${templateId}`, {
        method: 'DELETE',
      })
      if (res.ok) {
        showToast(`Template "${templateName}" deleted.`, 'success')
        router.refresh()
      } else {
        showToast('Failed to delete template.', 'error')
      }
    } catch {
      showToast('An error occurred.', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <button
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className="text-sm text-red-600 hover:text-red-800 disabled:opacity-50"
      >
        {loading ? 'Deleting...' : 'Delete'}
      </button>
      <ConfirmDialog
        open={showConfirm}
        title="Delete Template"
        description={`Are you sure you want to delete "${templateName}"? This cannot be undone.`}
        confirmLabel="Delete"
        destructive
        onConfirm={handleConfirm}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  )
}
