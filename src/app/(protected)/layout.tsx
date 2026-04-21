import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import AppShell from '@/components/layout/AppShell'
import { ToastProvider } from '@/context/toast'

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  const isAdmin = session.user.role === 'ADMIN'

  return (
    <ToastProvider>
      <AppShell
        userDisplayName={session.user.displayName}
        isAdmin={isAdmin}
      >
        {children}
      </AppShell>
    </ToastProvider>
  )
}
