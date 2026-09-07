'use client'

import { FormEvent, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

export default function LoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetch('/api/admin/stats').then(r => {
      if (r.ok) router.replace('/admin')
    }).catch(() => {})
  }, [router])

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const data = new FormData(event.currentTarget)
    const username = String(data.get('username') || '').trim()
    const password = String(data.get('password') || '')

    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      })

      if (res.ok) {
        router.push('/admin')
      } else {
        const body = await res.json().catch(() => ({}))
        setError(body.error || 'Incorrect username or password.')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 shadow-xl sm:p-9">
        <div className="flex items-center gap-3">
           <Image src="/logo.png" alt="Soft TechNews" width={150} height={40} loading="eager" className="h-9 w-auto object-contain" />
        </div>
        <h1 className="mt-8 text-2xl font-black text-slate-950">Sign in</h1>
        <form onSubmit={login} className="mt-7 space-y-5">
          <div>
            <label htmlFor="username" className="text-sm font-bold text-slate-700">Username</label>
            <input id="username" name="username" required autoComplete="username" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15" />
          </div>
          <div>
            <label htmlFor="password" className="text-sm font-bold text-slate-700">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15" />
          </div>
          {error && <p role="alert" className="text-sm font-semibold text-red-600">{error}</p>}
          <button disabled={loading} className="w-full rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white hover:bg-brand-700 disabled:opacity-50">{loading ? 'Signing in...' : 'Login'}</button>
        </form>
      </div>
    </main>
  )
}
