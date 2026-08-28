'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

const NAV = [
  { href: '/admin', label: 'Dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { href: '/admin/posts', label: 'Posts', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  { href: '/admin/categories', label: 'Categories', icon: 'M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z' },
  { href: '/admin/media', label: 'Media', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
]

const SIDEBAR_W = 256
const SIDEBAR_W_COLLAPSED = 72

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [collapsed, setCollapsed] = useState(false)

  useEffect(() => {
    // Middleware handles server-side auth. Fallback: check via stats API.
    fetch('/api/admin/stats').then(r => {
      if (r.status === 401) router.replace('/login')
    }).catch(() => {})
  }, [router])

  async function logout() {
    await fetch('/api/admin/logout', { method: 'POST' })
    router.push('/login')
  }

  const sidebarW = collapsed ? SIDEBAR_W_COLLAPSED : SIDEBAR_W

  return (
    <div className="flex min-h-screen bg-slate-100">
      {/* Sidebar */}
      <aside
        className="fixed inset-y-0 left-0 z-30 flex flex-col border-r border-slate-200 bg-[#07101f] text-white transition-all duration-300 hidden lg:flex"
        style={{ width: sidebarW }}
      >
        {/* Logo */}
        <div className="flex h-14 shrink-0 items-center border-b border-white/10 px-4">
          <div className="min-w-0 flex-1 overflow-hidden">
            {!collapsed && (
              <div className="whitespace-nowrap">
                <p className="font-black text-lg leading-tight">Softtechnews</p>
                <p className="text-[10px] text-slate-400">Admin Panel</p>
              </div>
            )}
            {collapsed && (
              <p className="text-center font-black text-lg">S</p>
            )}
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 space-y-1 overflow-y-auto p-3">
          {NAV.map((item) => {
            const isActive = item.href === '/admin' ? pathname === '/admin' : pathname.startsWith(item.href)
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`group relative flex items-center gap-3 w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${
                  isActive ? 'bg-brand-600 text-white' : 'text-slate-300 hover:bg-white/10'
                } ${collapsed ? 'justify-center' : ''}`}
              >
                <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={item.icon} />
                </svg>
                {!collapsed && <span className="truncate">{item.label}</span>}
                {collapsed && (
                  <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg group-hover:block z-50">
                    {item.label}
                  </span>
                )}
              </Link>
            )
          })}
        </nav>

        {/* Bottom: Collapse toggle + Logout */}
        <div className="shrink-0 border-t border-white/10 p-3 space-y-1">
          <button
            onClick={() => setCollapsed(!collapsed)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-300 hover:bg-white/10 ${collapsed ? 'justify-center' : ''}`}
          >
            <svg className="h-5 w-5 shrink-0 transition-transform duration-300" fill="none" viewBox="0 0 24 24" stroke="currentColor"
              style={{ transform: collapsed ? 'rotate(180deg)' : 'none' }}>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
            </svg>
            {!collapsed && <span>Collapse</span>}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg group-hover:block z-50">
                Expand sidebar
              </span>
            )}
          </button>
          <button
            onClick={logout}
            title={collapsed ? 'Logout' : undefined}
            className={`group relative flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-slate-300 hover:bg-white/10 ${collapsed ? 'justify-center' : ''}`}
          >
            <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            {!collapsed && <span>Logout</span>}
            {collapsed && (
              <span className="pointer-events-none absolute left-full ml-2 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-lg group-hover:block z-50">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main
        className="min-w-0 flex-1 transition-all duration-300 lg:ml-[var(--sidebar-w)]"
        style={{ '--sidebar-w': `${sidebarW}px` } as React.CSSProperties}
      >
        <header className="flex min-h-14 items-center justify-between border-b border-slate-200 bg-white px-5 sm:px-8 lg:hidden">
          <p className="font-black">Softtechnews</p>
        </header>
        {children}
      </main>
    </div>
  )
}
