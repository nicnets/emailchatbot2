import { getConfig } from '@/lib/config'
import SettingsClient from './SettingsClient'

export default async function SettingsPage() {
  const openaiKey = await getConfig('OPENAI_API_KEY')

  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500 mt-1">Configure API keys and system settings</p>
      </div>
      <SettingsClient hasOpenAIKey={!!openaiKey} />
    </div>
  )
}
