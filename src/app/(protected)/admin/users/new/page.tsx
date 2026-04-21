import UserForm from '@/components/admin/UserForm'

export default function NewUserPage() {
  return (
    <div className="p-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">New User</h1>
        <p className="text-gray-500 mt-1">Create a team member account</p>
      </div>
      <UserForm mode="create" />
    </div>
  )
}
