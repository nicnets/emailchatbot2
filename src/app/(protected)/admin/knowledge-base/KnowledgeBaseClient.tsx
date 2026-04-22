'use client'

import { useState, useRef, useEffect, FormEvent } from 'react'
import { Upload, Trash2, FileText, File, BookOpen, Pencil, X, Globe, Tag } from 'lucide-react'
import { useToast } from '@/context/toast'

interface Campaign {
  id: string
  name: string
}

interface KBCampaignLink {
  campaignId: string
  campaign: { name: string }
}

interface KBEntry {
  id: string
  title: string
  fileName: string
  fileType: string
  isGlobal: boolean
  createdAt: string | Date
  updatedAt: string | Date
  campaigns: KBCampaignLink[]
}

interface KnowledgeBaseClientProps {
  initialEntries: KBEntry[]
}

const FILE_TYPE_LABELS: Record<string, string> = {
  txt: 'Text',
  pdf: 'PDF',
  docx: 'Word',
}

const FILE_TYPE_ICONS: Record<string, typeof FileText> = {
  txt: FileText,
  pdf: File,
  docx: File,
}

export default function KnowledgeBaseClient({ initialEntries }: KnowledgeBaseClientProps) {
  const { showToast } = useToast()
  const [entries, setEntries] = useState<KBEntry[]>(initialEntries)
  const [campaigns, setCampaigns] = useState<Campaign[]>([])

  // Upload form state
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [isGlobal, setIsGlobal] = useState(true)
  const [selectedCampaignIds, setSelectedCampaignIds] = useState<string[]>([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  // Delete state
  const [deletingId, setDeletingId] = useState<string | null>(null)

  // Edit modal state
  const [editEntry, setEditEntry] = useState<KBEntry | null>(null)
  const [editIsGlobal, setEditIsGlobal] = useState(true)
  const [editCampaignIds, setEditCampaignIds] = useState<string[]>([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetch('/api/campaigns')
      .then((r) => r.json())
      .then((data: Campaign[]) => setCampaigns(data))
      .catch(() => {/* non-critical */})
  }, [])

  function toggleCampaign(id: string, list: string[], setter: (v: string[]) => void) {
    setter(list.includes(id) ? list.filter((c) => c !== id) : [...list, id])
  }

  async function handleUpload(e: FormEvent) {
    e.preventDefault()
    if (!file) return
    setUploadError('')
    setUploading(true)

    try {
      const form = new FormData()
      form.append('title', title)
      form.append('file', file)
      form.append('isGlobal', String(isGlobal))
      if (!isGlobal) {
        form.append('campaignIds', JSON.stringify(selectedCampaignIds))
      }

      const res = await fetch('/api/knowledge-base', { method: 'POST', body: form })
      const data = await res.json() as KBEntry & { error?: string }

      if (!res.ok) {
        setUploadError(data.error ?? 'Upload failed')
        return
      }

      setEntries((prev) => [data, ...prev])
      setTitle('')
      setFile(null)
      setIsGlobal(true)
      setSelectedCampaignIds([])
      if (fileRef.current) fileRef.current.value = ''
      showToast('Document added to knowledge base.', 'success')
    } catch {
      setUploadError('An unexpected error occurred')
    } finally {
      setUploading(false)
    }
  }

  async function handleDelete(id: string) {
    setDeletingId(id)
    try {
      const res = await fetch(`/api/knowledge-base/${id}`, { method: 'DELETE' })
      if (!res.ok) {
        showToast('Failed to delete entry.', 'error')
        return
      }
      setEntries((prev) => prev.filter((e) => e.id !== id))
      showToast('Entry deleted.', 'success')
    } finally {
      setDeletingId(null)
    }
  }

  function openEdit(entry: KBEntry) {
    setEditEntry(entry)
    setEditIsGlobal(entry.isGlobal)
    setEditCampaignIds(entry.campaigns.map((c) => c.campaignId))
  }

  function closeEdit() {
    setEditEntry(null)
  }

  async function handleSaveEdit() {
    if (!editEntry) return
    setSaving(true)
    try {
      const res = await fetch(`/api/knowledge-base/${editEntry.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isGlobal: editIsGlobal,
          campaignIds: editIsGlobal ? [] : editCampaignIds,
        }),
      })
      const data = await res.json() as KBEntry & { error?: string }
      if (!res.ok) {
        showToast(data.error ?? 'Failed to save changes.', 'error')
        return
      }
      setEntries((prev) => prev.map((e) => (e.id === data.id ? data : e)))
      showToast('Scope updated.', 'success')
      closeEdit()
    } catch {
      showToast('An unexpected error occurred.', 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="p-8 space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Knowledge Base</h1>
        <p className="text-gray-500 mt-1">
          Upload company documents. The AI will reference this content when answering questions about your company.
        </p>
      </div>

      {/* Upload form */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-base font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Upload className="h-4 w-4" />
          Upload Document
        </h2>
        <form onSubmit={handleUpload} className="space-y-4">
          <div>
            <label htmlFor="kb-title" className="block text-sm font-medium text-gray-700 mb-1">
              Document Title <span className="text-red-500">*</span>
            </label>
            <input
              id="kb-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Company Overview, Pricing Guide, FAQ"
              className="w-full max-w-md px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div>
            <label htmlFor="kb-file" className="block text-sm font-medium text-gray-700 mb-1">
              File <span className="text-red-500">*</span>
            </label>
            <input
              id="kb-file"
              ref={fileRef}
              type="file"
              accept=".txt,.pdf,.docx"
              required
              onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              className="block text-sm text-gray-600 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            <p className="text-xs text-gray-400 mt-1">Accepted formats: .txt, .pdf, .docx</p>
          </div>

          {/* Scope toggle */}
          <div className="flex items-center gap-3">
            <input
              id="kb-global"
              type="checkbox"
              checked={isGlobal}
              onChange={(e) => {
                setIsGlobal(e.target.checked)
                if (e.target.checked) setSelectedCampaignIds([])
              }}
              className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="kb-global" className="text-sm font-medium text-gray-700">
              Apply to all campaigns
            </label>
          </div>

          {/* Campaign multi-select */}
          {!isGlobal && campaigns.length > 0 && (
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Select campaigns</p>
              <div className="flex flex-wrap gap-2">
                {campaigns.map((c) => (
                  <label key={c.id} className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={selectedCampaignIds.includes(c.id)}
                      onChange={() => toggleCampaign(c.id, selectedCampaignIds, setSelectedCampaignIds)}
                      className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{c.name}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {uploadError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {uploadError}
            </div>
          )}

          <button
            type="submit"
            disabled={uploading || !file}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            <Upload className="h-4 w-4" />
            {uploading ? 'Uploading...' : 'Upload'}
          </button>
        </form>
      </div>

      {/* Entries list */}
      <div>
        <h2 className="text-base font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <BookOpen className="h-4 w-4" />
          Documents ({entries.length})
        </h2>

        {entries.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <BookOpen className="h-8 w-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500">No documents yet. Upload your first one above.</p>
          </div>
        ) : (
          <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50">
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Title
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    File
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Scope
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Added
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {entries.map((entry) => {
                  const Icon = FILE_TYPE_ICONS[entry.fileType] ?? FileText
                  return (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 font-medium text-gray-900 text-sm">
                        {entry.title}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5">
                          <Icon className="h-3.5 w-3.5 flex-shrink-0" />
                          {entry.fileName}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
                          {FILE_TYPE_LABELS[entry.fileType] ?? entry.fileType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {entry.isGlobal ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-green-50 text-green-700">
                            <Globe className="h-3 w-3" />
                            Global
                          </span>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {entry.campaigns.length === 0 ? (
                              <span className="text-xs text-gray-400 italic">None</span>
                            ) : (
                              entry.campaigns.map((c) => (
                                <span
                                  key={c.campaignId}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-purple-50 text-purple-700"
                                >
                                  <Tag className="h-3 w-3" />
                                  {c.campaign.name}
                                </span>
                              ))
                            )}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(entry.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <button
                            onClick={() => openEdit(entry)}
                            className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-800"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(entry.id)}
                            disabled={deletingId === entry.id}
                            className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            {deletingId === entry.id ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Edit modal */}
      {editEntry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-gray-900">Edit Scope — {editEntry.title}</h3>
              <button onClick={closeEdit} className="text-gray-400 hover:text-gray-600">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="edit-global"
                type="checkbox"
                checked={editIsGlobal}
                onChange={(e) => {
                  setEditIsGlobal(e.target.checked)
                  if (e.target.checked) setEditCampaignIds([])
                }}
                className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <label htmlFor="edit-global" className="text-sm font-medium text-gray-700">
                Apply to all campaigns
              </label>
            </div>

            {!editIsGlobal && campaigns.length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Select campaigns</p>
                <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
                  {campaigns.map((c) => (
                    <label key={c.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={editCampaignIds.includes(c.id)}
                        onChange={() => toggleCampaign(c.id, editCampaignIds, setEditCampaignIds)}
                        className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{c.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                onClick={closeEdit}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={saving}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
