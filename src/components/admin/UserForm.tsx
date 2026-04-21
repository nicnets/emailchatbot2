'use client'

import { useState, FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { useToast } from '@/context/toast'

interface UserFormProps {
  initialData?: {
    id?: string
    username: string
    displayName: string
    role: string
    isActive: boolean
  }
  mode: 'create' | 'edit'
  currentUserId?: string
}

export default function UserForm({ initialData, mode, currentUserId }: UserFormProps) {
  const router = useRouter()
  const { showToast } = useToast()
  const [username, setUsername] = useState(initialData?.username ?? '')
  const [displayName, setDisplayName] = useState(initialData?.displayName ?? '')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState(initialData?.role ?? 'USER')
  const [isActive, setIsActive] = useState(initialData?.isActive ?? true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const isSelf = initialData?.id === currentUserId

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const url =
        mode === 'edit' && initialData?.id
          ? `/api/users/${initialData.id}`
          : '/api/users'

      const payload: Record<string, unknown> = { displayName, role, isActive }
      if (mode === 'create') {
        payload.username = username
        payload.password = password
      } else if (password) {
        payload.password = password
      }

      const response = await fetch(url, {
        method: mode === 'edit' ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!response.ok) {
        const data = await response.json() as { error: string }
        setError(data.error || 'Something went wrong')
        return
      }

      showToast(
        mode === 'edit' ? 'User updated.' : 'User created.',
        'success'
      )
      router.push('/admin/users')
      router.refresh()
    } catch {
      setError('An unexpected error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-lg">
      <div>
        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
          Username <span className="text-red-500">*</span>
        </label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required={mode === 'create'}
          disabled={mode === 'edit'}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 disabled:text-gray-500"
          placeholder="lowercase, no spaces"
        />
      </div>

      <div>
        <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 mb-1">
          Display Name <span className="text-red-500">*</span>
        </label>
        <input
          id="displayName"
          type="text"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          required
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder="Full name shown in sidebar"
        />
      </div>

      <div>
        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
          Password {mode === 'create' && <span className="text-red-500">*</span>}
        </label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required={mode === 'create'}
          minLength={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          placeholder={mode === 'edit' ? 'Leave blank to keep current password' : 'Minimum 6 characters'}
        />
      </div>

      <div>
        <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
          Role <span className="text-red-500">*</span>
        </label>
        <select
          id="role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
        >
          <option value="USER">User</option>
          <option value="ADMIN">Admin</option>
        </select>
      </div>

      <div className="flex items-center gap-3">
        <input
          id="isActive"
          type="checkbox"
          checked={isActive}
          onChange={(e) => setIsActive(e.target.checked)}
          disabled={isSelf}
          className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500 disabled:opacity-50"
        />
        <label
          htmlFor="isActive"
          className={`text-sm font-medium ${isSelf ? 'text-gray-400' : 'text-gray-700'}`}
        >
          Active (can log in)
          {isSelf && <span className="ml-2 text-xs text-gray-400">(cannot deactivate yourself)</span>}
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
          {loading ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create User'}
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
