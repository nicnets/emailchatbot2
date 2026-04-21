'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { LayoutDashboard, Settings, Users, LogOut, ChevronRight, X, Key, BookOpen } from 'lucide-react'
import { clsx } from 'clsx'

interface SidebarProps {
  userDisplayName: string
  isAdmin: boolean
  onClose?: () => void
}

export default function Sidebar({ userDisplayName, isAdmin, onClose }: SidebarProps) {
  const pathname = usePathname()

  const navLinks = [
    {
      href: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    ...(isAdmin
      ? [
          {
            href: '/admin/campaigns',
            label: 'Campaigns',
            icon: Settings,
          },
          {
            href: '/admin/knowledge-base',
            label: 'Knowledge Base',
            icon: BookOpen,
          },
          {
            href: '/admin/users',
            label: 'Users',
            icon: Users,
          },
          {
            href: '/admin/settings',
            label: 'Settings',
            icon: Key,
          },
        ]
      : []),
  ]

  return (
    <div className="flex flex-col h-full bg-gray-900 text-white w-64">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-700 flex items-center justify-between">
        <div>
          <h1 className="text-lg font-bold text-white">GPT Central</h1>
          <p className="text-xs text-gray-400 mt-0.5">Email Response Tool</p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="lg:hidden p-1 rounded text-gray-400 hover:text-white"
            aria-label="Close menu"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        {navLinks.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href || pathname.startsWith(link.href + '/')
          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(
                'flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-gray-300 hover:bg-gray-700 hover:text-white'
              )}
            >
              <Icon className="h-4 w-4 flex-shrink-0" />
              {link.label}
              {isActive && <ChevronRight className="h-3 w-3 ml-auto" />}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-3 py-4 border-t border-gray-700">
        <div className="px-3 py-2 mb-2">
          <p className="text-sm font-medium text-white truncate">{userDisplayName}</p>
          <p className="text-xs text-gray-400">{isAdmin ? 'Administrator' : 'User'}</p>
        </div>
        <button
          onClick={() => signOut({ callbackUrl: '/login' })}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-md text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white transition-colors"
        >
          <LogOut className="h-4 w-4 flex-shrink-0" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
