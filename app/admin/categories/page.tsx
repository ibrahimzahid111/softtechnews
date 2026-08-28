'use client'

import { FormEvent, useEffect, useState } from 'react'

type Category = { id: string; name: string; slug: string; count: number }

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [newName, setNewName] = useState('')
  const [editId, setEditId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')

  useEffect(() => {
    fetchCategories()
  }, [])

  async function fetchCategories() {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/categories')
      const data = await res.json()
      setCategories(data.categories || [])
    } catch { /* ignore */ }
    setLoading(false)
  }

  async function handleAdd(e: FormEvent) {
    e.preventDefault()
    if (!newName.trim()) return
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName.trim() }),
      })
      if (res.ok) { setNewName(''); fetchCategories() }
    } catch { /* ignore */ }
  }

  async function handleSaveEdit(id: string) {
    if (!editName.trim()) return
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, name: editName.trim() }),
      })
      if (res.ok) { setEditId(null); setEditName(''); fetchCategories() }
    } catch { /* ignore */ }
  }

  async function handleDelete(id: string) {
    if (!confirm('Delete this category?')) return
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (res.ok) fetchCategories()
    } catch { /* ignore */ }
  }

  return (
    <div className="p-5 sm:p-8">
      <h1 className="text-2xl font-black mb-6">Categories</h1>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <form onSubmit={handleAdd} className="flex gap-2 mb-6">
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            placeholder="Category name"
            className="flex-1 rounded-lg border border-slate-200 px-4 py-2.5 text-sm focus:border-brand-500 focus:ring-2 focus:ring-brand-500/15"
          />
          <button type="submit" className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-700">
            Add Category
          </button>
        </form>

        <div className="divide-y divide-slate-100">
          {loading ? (
            <p className="py-4 text-center text-slate-400">Loading...</p>
          ) : categories.length === 0 ? (
            <p className="py-4 text-center text-slate-400">No categories yet</p>
          ) : (
            categories.map((cat) => (
              <div key={cat.id} className="flex items-center justify-between py-3">
                {editId === cat.id ? (
                  <div className="flex items-center gap-2 flex-1">
                    <input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      autoFocus
                      className="flex-1 rounded-lg border border-slate-200 px-3 py-1.5 text-sm focus:border-brand-500"
                      onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(cat.id)}
                    />
                    <button onClick={() => handleSaveEdit(cat.id)}
                      className="rounded bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-600 hover:bg-emerald-100">
                      Save
                    </button>
                    <button onClick={() => { setEditId(null); setEditName('') }}
                      className="text-xs text-slate-400 hover:text-slate-600">
                      Cancel
                    </button>
                  </div>
                ) : (
                  <>
                    <div>
                      <p className="font-semibold">{cat.name}</p>
                      <p className="text-xs text-slate-400">/{cat.slug} — {cat.count} posts</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={() => { setEditId(cat.id); setEditName(cat.name) }}
                        className="rounded bg-blue-50 px-3 py-1 text-xs font-bold text-blue-600 hover:bg-blue-100">
                        Edit
                      </button>
                      <button onClick={() => handleDelete(cat.id)}
                        className="rounded bg-red-50 px-3 py-1 text-xs font-bold text-red-600 hover:bg-red-100">
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
