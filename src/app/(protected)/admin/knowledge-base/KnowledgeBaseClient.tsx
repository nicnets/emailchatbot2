'use client'

import { useState, useRef, FormEvent } from 'react'
import { Upload, Trash2, FileText, File, BookOpen } from 'lucide-react'
import { useToast } from '@/context/toast'

interface KBEntry {
  id: string
  title: string
  fileName: string
  fileType: string
  createdAt: string | Date
  updatedAt: string | Date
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
  const [title, setTitle] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const fileRef = useRef<HTMLInputElement>(null)

  async function handleUpload(e: FormEvent) {
    e.preventDefault()
    if (!file) return
    setUploadError('')
    setUploading(true)

    try {
      const form = new FormData()
      form.append('title', title)
      form.append('file', file)

      const res = await fetch('/api/knowledge-base', { method: 'POST', body: form })
      const data = await res.json() as KBEntry & { error?: string }

      if (!res.ok) {
        setUploadError(data.error ?? 'Upload failed')
        return
      }

      setEntries((prev) => [data, ...prev])
      setTitle('')
      setFile(null)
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
                      <td className="px-6 py-4 text-sm text-gray-500">
                        {new Date(entry.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                        })}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => handleDelete(entry.id)}
                          disabled={deletingId === entry.id}
                          className="inline-flex items-center gap-1 text-sm text-red-600 hover:text-red-800 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {deletingId === entry.id ? 'Deleting...' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
