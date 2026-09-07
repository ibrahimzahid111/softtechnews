'use client'

import { ChangeEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Image from '@tiptap/extension-image'
import { Table } from '@tiptap/extension-table'
import { TableRow } from '@tiptap/extension-table-row'
import { TableCell } from '@tiptap/extension-table-cell'
import { TableHeader } from '@tiptap/extension-table-header'
import Placeholder from '@tiptap/extension-placeholder'
import Underline from '@tiptap/extension-underline'
import TextAlign from '@tiptap/extension-text-align'
import Link from '@tiptap/extension-link'
import { Extension, Node as TiptapNode, mergeAttributes } from '@tiptap/core'

const Figure = TiptapNode.create({
  name: 'figure',
  group: 'block',
  content: 'inline*',
  draggable: true,
  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
      title: { default: null },
    }
  },
  parseHTML() {
    return [
      {
        tag: 'figure',
        getAttrs: (element) => {
          const img = (element as HTMLElement).querySelector('img')
          if (!img) return false
          return {
            src: img.getAttribute('src'),
            alt: img.getAttribute('alt'),
            title: img.getAttribute('title'),
          }
        },
      },
    ]
  },
  renderHTML({ HTMLAttributes }) {
    return ['figure', mergeAttributes(HTMLAttributes), ['img', { src: HTMLAttributes.src, alt: HTMLAttributes.alt, title: HTMLAttributes.title }]]
  },
})

type CategoryItem = { id: string; name: string; slug: string; count: number }
type RightTab = 'post' | 'seo'
type SeoItem = { label: string; ok: boolean; detail: string }
type MediaItem = { id: string; url: string; alt_text?: string | null }
type MediaPickerMode = 'featured' | 'content'

const TableDeleteKey = Extension.create({
  name: 'tableDeleteKey',
  addKeyboardShortcuts() {
    return {
      Backspace: ({ editor }) => {
        if (!editor.isActive('table')) return false
        const { empty } = editor.state.selection
        if (!empty) return false
        const { $from } = editor.state.selection
        const textContent = $from.parent.textContent
        if (textContent === '') {
          return editor.chain().focus().deleteTable().run()
        }
        return false
      },
    }
  },
})

function analyzeSeo(post: { title: string; slug: string; excerpt: string; content: string; keyword: string; category: string; featured_image: string }): { score: number; items: SeoItem[] } {
  const items: SeoItem[] = []
  const kw = (post.keyword || '').trim().toLowerCase()
  const title = post.title || ''
  const slug = post.slug || ''
  const excerpt = post.excerpt || ''
  const content = (post.content || '').replace(/<[^>]*>/g, ' ')
  const words = content.split(/\s+/).filter(Boolean).length
  const tLen = title.length
  if (tLen >= 30 && tLen <= 60) items.push({ label: 'SEO Title Length', ok: true, detail: `${tLen} chars (ideal: 30-60)` })
  else if (tLen >= 20 && tLen <= 70) items.push({ label: 'SEO Title Length', ok: true, detail: `${tLen} chars (good)` })
  else items.push({ label: 'SEO Title Length', ok: false, detail: `${tLen} chars (should be 30-60)` })
  if (kw && title.toLowerCase().includes(kw.split(' ')[0])) items.push({ label: 'Keyword in Title', ok: true, detail: 'Found in title' })
  else if (kw) items.push({ label: 'Keyword in Title', ok: false, detail: `Add "${kw.split(' ')[0]}" to title` })
  else items.push({ label: 'Keyword in Title', ok: false, detail: 'Set a focus keyword' })
  const mLen = excerpt.length
  if (mLen >= 120 && mLen <= 160) items.push({ label: 'Meta Description', ok: true, detail: `${mLen} chars (ideal)` })
  else if (mLen >= 80) items.push({ label: 'Meta Description', ok: true, detail: `${mLen} chars` })
  else items.push({ label: 'Meta Description', ok: false, detail: `${mLen} chars (write 120-160)` })
  if (slug.length >= 10 && slug.length <= 60) items.push({ label: 'URL Slug', ok: true, detail: `${slug.length} chars (good)` })
  else items.push({ label: 'URL Slug', ok: false, detail: `${slug.length} chars (aim 10-60)` })
  if (words >= 1500) items.push({ label: 'Content Length', ok: true, detail: `${words} words (excellent)` })
  else if (words >= 800) items.push({ label: 'Content Length', ok: true, detail: `${words} words (good)` })
  else if (words >= 300) items.push({ label: 'Content Length', ok: false, detail: `${words} words (aim 800+)` })
  else items.push({ label: 'Content Length', ok: false, detail: `${words} words (too short)` })
  const h2Count = (post.content || '').match(/<h2/gi)?.length || 0
  if (h2Count >= 3) items.push({ label: 'Subheadings (H2)', ok: true, detail: `${h2Count} found` })
  else items.push({ label: 'Subheadings (H2)', ok: false, detail: `${h2Count} (add at least 3)` })
  if (post.featured_image) items.push({ label: 'Featured Image', ok: true, detail: 'Set' })
  else items.push({ label: 'Featured Image', ok: false, detail: 'Add one' })
  if (post.category) items.push({ label: 'Category', ok: true, detail: `"${post.category}"` })
  else items.push({ label: 'Category', ok: false, detail: 'Assign one' })
  const links = Array.from((post.content || '').matchAll(/<a\b[^>]*\bhref=["']([^"']+)["'][^>]*>/gi), (match) => match[1])
  const internalLinks = links.filter((href) => href.startsWith('/') || href.startsWith('#') || href.startsWith('?') || href.toLowerCase().includes('softtechnews')).length
  const externalLinks = links.length - internalLinks
  if (internalLinks > 0) items.push({ label: 'Internal Links', ok: true, detail: `${internalLinks} found` })
  else items.push({ label: 'Internal Links', ok: false, detail: 'Add at least 1 link to another page on your site' })
  if (externalLinks > 0) items.push({ label: 'External Links', ok: true, detail: `${externalLinks} found` })
  else items.push({ label: 'External Links', ok: false, detail: 'Add at least 1 link to a useful external source' })
  const score = Math.round((items.filter((i) => i.ok).length / items.length) * 100)
  return { score, items }
}

function generateSlug(title: string) {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function normalizeEditorContent(content: string): string {
  return content.replace(/<figure(?:\s[^>]*)?>\s*(<img\b[^>]*>)\s*(?:<figcaption[\s\S]*?<\/figcaption>\s*)?<\/figure>/gi, '$1')
}
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

function ToolbarButton({ onClick, active, disabled, children, title }: {
  onClick: () => void; active?: boolean; disabled?: boolean; children: React.ReactNode; title?: string
}) {
  return (
    <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={onClick} disabled={disabled} title={title}
      className={`rounded p-1.5 text-sm transition-colors ${active ? 'bg-blue-100 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'} ${disabled ? 'opacity-30' : ''}`}>
      {children}
    </button>
  )
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function BlockTypeSelect({ editor }: { editor: any }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    function handleClick(e: MouseEvent) { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [open])

  const blocks = [
    { label: 'Paragraph', icon: '¶', action: () => editor.chain().focus().setParagraph().run(), active: editor.isActive('paragraph') },
    { label: 'Heading 1', icon: 'H1', action: () => editor.chain().focus().toggleHeading({ level: 1 }).run(), active: editor.isActive('heading', { level: 1 }) },
    { label: 'Heading 2', icon: 'H2', action: () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active: editor.isActive('heading', { level: 2 }) },
    { label: 'Heading 3', icon: 'H3', action: () => editor.chain().focus().toggleHeading({ level: 3 }).run(), active: editor.isActive('heading', { level: 3 }) },
    { label: 'Heading 4', icon: 'H4', action: () => editor.chain().focus().toggleHeading({ level: 4 }).run(), active: editor.isActive('heading', { level: 4 }) },
    { label: 'Bullet List', icon: '•≡', action: () => editor.chain().focus().toggleBulletList().run(), active: editor.isActive('bulletList') },
    { label: 'Numbered List', icon: '1.', action: () => editor.chain().focus().toggleOrderedList().run(), active: editor.isActive('orderedList') },
    { label: 'Blockquote', icon: '❝', action: () => editor.chain().focus().toggleBlockquote().run(), active: editor.isActive('blockquote') },
    { label: 'Code Block', icon: '</>', action: () => editor.chain().focus().toggleCodeBlock().run(), active: editor.isActive('codeBlock') },
    { label: 'Table', icon: '⊞', action: () => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(), active: false },
  ]

  const current = blocks.find(b => b.active) || blocks[0]

  return (
    <div className="relative" ref={ref}>
      <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setOpen(!open)}
        className="flex items-center gap-1 rounded border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
        {current.label}
        <svg className={`h-3 w-3 transition-transform ${open ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-1 w-48 rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
          {blocks.map((b) => (
            <button type="button" key={b.label} onMouseDown={(e) => e.preventDefault()} onClick={() => { b.action(); setOpen(false) }}
              className={`flex w-full items-center gap-2 px-3 py-2 text-left text-sm hover:bg-slate-50 ${b.active ? 'bg-blue-50 text-blue-700 font-semibold' : 'text-slate-700'}`}>
              <span className="w-6 text-center text-xs font-bold text-slate-400">{b.icon}</span>
              {b.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const editorStyles = `
  .tiptap { min-height: 400px; outline: none; line-height: 1.75; color: #0f172a; cursor: text; }
  .tiptap p { margin: 0.75em 0; }
  .tiptap h1 { font-size: 2.25rem; line-height: 1.15; font-weight: 800; margin: 2rem 0 0.75rem; letter-spacing: -0.02em; }
  .tiptap h2 { font-size: 1.75rem; line-height: 1.25; font-weight: 800; margin: 2rem 0 0.75rem; letter-spacing: -0.015em; }
  .tiptap h3 { font-size: 1.375rem; line-height: 1.35; font-weight: 700; margin: 1.75rem 0 0.5rem; letter-spacing: -0.01em; }
  .tiptap h4 { font-size: 1.125rem; line-height: 1.4; font-weight: 700; margin: 1.5rem 0 0.5rem; }
  .tiptap h5 { font-size: 1rem; line-height: 1.5; font-weight: 600; margin: 1.25rem 0 0.5rem; }
  .tiptap h6 { font-size: 0.875rem; line-height: 1.5; font-weight: 600; margin: 1.25rem 0 0.5rem; text-transform: uppercase; letter-spacing: 0.05em; color: #475569; }
  .tiptap ul { list-style: disc; padding-left: 1.5rem; }
  .tiptap ol { list-style: decimal; padding-left: 1.5rem; }
  .tiptap blockquote { border-left: 3px solid #cbd5e1; padding-left: 1rem; color: #475569; }
  .tiptap pre { background: #0f172a; color: #e2e8f0; border-radius: 0.5rem; padding: 1rem; overflow-x: auto; }
  .tiptap code { background: #f1f5f9; border-radius: 0.25rem; padding: 0.1rem 0.25rem; }
  .tiptap pre code { background: transparent; padding: 0; }
  .tiptap a { color: #2563eb; text-decoration: underline; cursor: pointer; }
  .tiptap img { display: block; max-width: 100%; height: auto; border-radius: 0.5rem; }
  .tiptap figure { margin: 1.5rem 0; }
  .tiptap figure img { width: 100%; }
  .tiptap figure figcaption { text-align: center; font-size: 0.875rem; color: #64748b; margin-top: 0.5rem; }
  .tiptap table { border-collapse: collapse; width: 100%; table-layout: fixed; }
  .tiptap th, .tiptap td { border: 1px solid #cbd5e1; padding: 0.5rem; vertical-align: top; }
  .tiptap th { background: #f8fafc; font-weight: 700; }
`

export default function PostEditorPage({ editId }: { editId?: string }) {
  const router = useRouter()
  const isEdit = !!editId
  const [saving, setSaving] = useState(false)
  const [showSidebar, setShowSidebar] = useState(true)
  const [rightTab, setRightTab] = useState<RightTab>('post')
  const [showExcerpt, setShowExcerpt] = useState(false)
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [title, setTitle] = useState('')
  const [slug, setSlug] = useState('')
  const [excerpt, setExcerpt] = useState('')
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [featuredImage, setFeaturedImage] = useState('')
  const [showMediaPicker, setShowMediaPicker] = useState(false)
  const [mediaPickerMode, setMediaPickerMode] = useState<MediaPickerMode>('featured')
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([])
  const [mediaLoading, setMediaLoading] = useState(false)
  const [published, setPublished] = useState(false)
  const [publishDate, setPublishDate] = useState('')
  const [originalTitle, setOriginalTitle] = useState('')
  const [editorContent, setEditorContent] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [editorKey, setEditorKey] = useState(0)
  const [authReady, setAuthReady] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    editable: true,
    shouldRerenderOnTransaction: true,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3, 4, 5, 6] },
        link: false,
        underline: false,
      }),
      Image.configure({ inline: true, allowBase64: true }),
      Figure,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({ placeholder: 'Type / to choose a block, or start writing...' }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false }),
      TableDeleteKey,
    ],
    content: '',
    editorProps: {
      attributes: {
        class: 'tiptap focus:outline-none min-h-[400px] px-0 py-0',
        spellcheck: 'true',
        autocomplete: 'off',
        autocorrect: 'on',
      },
    },
    onUpdate: ({ editor }) => {
      setEditorContent(editor.getHTML())
      setEditorKey(k => k + 1)
    },
    onSelectionUpdate: () => {
      setEditorKey(k => k + 1)
    },
  })

  const postForSeo = useMemo(() => ({
    title, slug, excerpt, content: editorContent, keyword, category, featured_image: featuredImage,
  }), [title, slug, excerpt, editorContent, keyword, category, featuredImage])
  const seoScore = useMemo(() => analyzeSeo(postForSeo), [postForSeo])

  useEffect(() => {
    let active = true
    const init = async () => {
      try {
        const r = await fetch('/api/admin/categories')
        if (r.status === 401) {
          router.replace('/login')
          return
        }
        const d = await r.json()
        if (active && d) setCategories(d.categories || [])
      } catch {
        if (active) setCategories([])
      }

      if (active) setAuthReady(true)

      if (isEdit && editId) {
        try {
          const r = await fetch(`/api/admin/posts/${editId}`)
          const d = await r.json()
          if (active && d.post) {
            const p = d.post
            setTitle(p.title || '')
            setSlug(p.slug || '')
            setExcerpt(p.excerpt || '')
            const focusKeyword = Array.isArray(p.seo_meta)
              ? p.seo_meta[0]?.focus_keyword || ''
              : p.seo_meta?.focus_keyword || ''
            setKeyword(focusKeyword)
            setCategory(p.category || '')
            setFeaturedImage(p.featured_image || '')
            setPublished(!!p.published)
            if (p.published_at) {
              const dateVal = new Date(p.published_at)
              setPublishDate(dateVal.toISOString().slice(0, 16))
            }
            setOriginalTitle(p.title || '')
            setEditorContent(p.content || '')

            if (editor) {
              editor.commands.setContent(normalizeEditorContent(p.content || ''), { emitUpdate: false })
            }
          }
        } catch {
          if (active) setUploadError('Could not load the post.')
        }
      }
    }
    init()
    return () => { active = false }
  }, [router, isEdit, editId, editor])

  useEffect(() => {
    if (!editor || !isEdit || !editorContent) return
    const current = editor.getHTML()
    if (current === '<p></p>' || current === '') {
      editor.commands.setContent(normalizeEditorContent(editorContent), { emitUpdate: false })
    }
  }, [editor, isEdit, editorContent])

  const handleTitleChange = useCallback((value: string) => {
    setTitle(value)
    if (!isEdit || slug === generateSlug(originalTitle)) setSlug(generateSlug(value))
  }, [isEdit, slug, originalTitle])

  function validateImage(file: File): string | null {
    if (file.size > MAX_IMAGE_SIZE) return `Image too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max 5MB.`
    if (!file.type.startsWith('image/')) return 'File is not an image.'
    return null
  }

  async function uploadImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    e.target.value = ''
    const err = validateImage(file); if (err) { setUploadError(err); return }
    const fd = new FormData(); fd.append('file', file)
    setUploadError('')
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.url) {
        editor?.chain().focus().setImage({ src: data.url }).run()
      } else {
        setUploadError(data.error || 'Upload failed')
      }
    } catch {
      setUploadError('Image upload failed: Network error')
    }
  }

  async function uploadFeaturedImage(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return
    e.target.value = ''
    const err = validateImage(file); if (err) { setUploadError(err); return }
    const fd = new FormData(); fd.append('file', file)
    setUploadError('')
    try {
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (data.url) {
        setFeaturedImage(data.url)
      } else {
        setUploadError(data.error || 'Upload failed')
      }
    } catch {
      setUploadError('Featured image upload failed: Network error')
    }
  }

  async function openMediaPicker(mode: MediaPickerMode = 'featured') {
    setMediaPickerMode(mode)
    setShowMediaPicker(true)
    setMediaLoading(true)
    try {
      const res = await fetch('/api/admin/media')
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Could not load media library')
      setMediaItems(data.media || [])
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : 'Could not load media library')
    } finally {
      setMediaLoading(false)
    }
  }

  function selectMedia(item: MediaItem) {
    if (mediaPickerMode === 'content') {
      editor?.chain().focus().setImage({ src: item.url, alt: item.alt_text || '' }).run()
    } else {
      setFeaturedImage(item.url)
    }
    setShowMediaPicker(false)
  }

  function addImageByUrl() {
    if (!editor) return
    const url = prompt('Enter image URL:')
    if (!url?.trim()) return
    editor.chain().focus().setImage({ src: url.trim() }).run()
  }

  function editSelectedImageAlt() {
    if (!editor || !editor.isActive('image')) return
    const currentAlt = editor.getAttributes('image').alt || ''
    const alt = prompt('Enter image alt text:', currentAlt)
    if (alt === null) return
    editor.chain().focus().updateAttributes('image', { alt: alt.trim() }).run()
  }

  function addLink() {
    if (!editor) return
    const previousUrl = editor.getAttributes('link').href || ''
    const url = prompt('Enter URL:', previousUrl)
    if (url === null) return

    if (!url.trim()) {
      editor.chain().focus().unsetLink().run()
      return
    }

    const href = /^https?:\/\//i.test(url.trim()) ? url.trim() : `https://${url.trim()}`
    editor.chain().focus().extendMarkRange('link').setLink({ href }).run()
  }

  async function handleSave(publish: boolean) {
    setSaving(true)
    setUploadError('')
    if (!editor) {
      setUploadError('Editor is still loading. Please try again.')
      setSaving(false)
      return
    }

    const content = editor.getHTML()
    try {
      let res
      const payload = {
        title, slug, excerpt, content,
        category, featured_image: featuredImage,
        published: publish,
        published_at: publish ? (publishDate ? new Date(publishDate).toISOString() : new Date().toISOString()) : null,
        seoTitle: title,
        metaDescription: excerpt,
        focusKeyword: keyword,
      }
      if (isEdit) {
        res = await fetch(`/api/admin/posts/${editId}`, {
          method: 'PUT', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      } else {
        res = await fetch('/api/admin/posts/create', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        })
      }
      const data = await res.json()
      if (!res.ok) {
        setUploadError(data.error || 'Save failed')
      } else {
        router.push('/admin/posts')
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Network error')
    }
    setSaving(false)
  }

  if (!authReady) return <div className="min-h-screen bg-white" />

  const scoreColor = seoScore.score >= 80 ? 'text-emerald-600' : seoScore.score >= 60 ? 'text-amber-600' : 'text-red-600'

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: editorStyles }} />
      <div className="flex h-screen flex-col bg-white text-slate-900">
      {/* Top Toolbar */}
      <header className="flex shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 py-1.5">
        <div className="flex items-center gap-2">
          <button onClick={() => router.push('/admin/posts')} className="rounded p-1.5 hover:bg-slate-100" title="Back to Posts">
            <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          <div className="hidden sm:flex items-center gap-1 text-slate-400">
            <button onClick={() => editor?.chain().focus().undo().run()} disabled={!editor?.can().undo()}
              className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-30" title="Undo">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h10a5 5 0 015 5v0a5 5 0 01-5 5H3" /></svg>
            </button>
            <button onClick={() => editor?.chain().focus().redo().run()} disabled={!editor?.can().redo()}
              className="rounded p-1.5 hover:bg-slate-100 disabled:opacity-30" title="Redo">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 10H11a5 5 0 00-5 5v0a5 5 0 005 5h10" /></svg>
            </button>
          </div>
        </div>

        <div className="flex-1 text-center">
          <span className="text-sm text-slate-400">{title || (isEdit ? originalTitle || 'No title' : 'No title')} · Post</span>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={() => handleSave(false)} disabled={saving} className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">
            Save draft
          </button>
          <button onClick={() => { setShowSidebar(true); setRightTab('seo') }} className={`flex items-center gap-1 rounded-lg border px-3 py-1.5 text-xs font-bold ${seoScore.score >= 80 ? 'border-emerald-200 text-emerald-600' : seoScore.score >= 60 ? 'border-amber-200 text-amber-600' : 'border-red-200 text-red-600'}`}>
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
            {seoScore.score} / 100
          </button>
          <button onClick={() => setShowSidebar(!showSidebar)} className="rounded p-1.5 hover:bg-slate-100" title="Settings">
            <svg className="h-5 w-5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.066 2.573c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.573 1.066c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.066-2.573c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
          </button>
          <button onClick={() => handleSave(true)} disabled={saving}
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50">
            {saving ? 'Publishing...' : isEdit ? 'Update' : 'Publish'}
          </button>
        </div>
      </header>

      {uploadError && (
        <div className="flex shrink-0 items-center justify-between bg-red-50 border-b border-red-200 px-4 py-2">
          <span className="text-sm text-red-700">{uploadError}</span>
          <button onClick={() => setUploadError('')} className="text-red-500 hover:text-red-700">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
      )}

      {/* Editor Toolbar */}
      {editor && (
        <div className="flex shrink-0 flex-wrap items-center gap-1 border-b border-slate-200 bg-white px-4 py-1.5">
          <BlockTypeSelect editor={editor} />
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z" /><path d="M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 4h-9M14 20H5M15 4L9 20" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M6 3v7a6 6 0 006 6 6 6 0 006-6V3M4 21h16" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17.3 4.9c-1.2-1.2-3-1.9-5-1.9C9.1 3 5.5 5.3 4 8.5M3 12h18M6.7 19.1c1.2 1.2 3 1.9 5 1.9 3.2 0 6.8-2.3 8.3-5.5" /></svg>
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={addLink} active={editor.isActive('link')} title="Link">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" /><path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" /></svg>
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M10 6h11M10 12h11M10 18h11M3 5v2M3 10v1M3 16v4" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><path d="M6 17h3l2-4V7H5v6h3zm8 0h3l2-4V7h-6v6h3z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Code Block">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M16 18l6-6-6-6M8 6l-6 6 6 6" /></svg>
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()} title="Insert Table">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M3 3h18v18H3zM3 9h18M3 15h18M9 3v18M15 3v18" /></svg>
          </ToolbarButton>
          {editor.isActive('table') && (
            <>
              <ToolbarButton onClick={() => editor.chain().focus().addColumnAfter().run()} title="Add Column After">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M12 5v14M5 12h14" /></svg>
              </ToolbarButton>
              <ToolbarButton onClick={() => editor.chain().focus().addRowAfter().run()} title="Add Row After">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M5 12h14M12 5v14" /></svg>
              </ToolbarButton>
              <ToolbarButton onClick={() => editor.chain().focus().deleteColumn().run()} title="Delete Column">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M18 6L6 18M6 6l12 12" /></svg>
              </ToolbarButton>
              <ToolbarButton onClick={() => editor.chain().focus().deleteRow().run()} title="Delete Row">
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M18 6L6 18M6 6l12 12" /></svg>
              </ToolbarButton>
              <ToolbarButton onClick={() => editor.chain().focus().deleteTable().run()} title="Delete Table">
                <svg className="h-4 w-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </ToolbarButton>
            </>
          )}
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <label onMouseDown={(e) => e.preventDefault()} className="rounded p-1.5 text-slate-600 hover:bg-slate-100 cursor-pointer" title="Insert Image">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <input type="file" accept="image/*" onChange={uploadImage} className="sr-only" />
          </label>
          <ToolbarButton onClick={addImageByUrl} title="Insert Image by URL">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => openMediaPicker('content')} title="Insert Image from Media Library">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2-2v12a2 2 0 002 2z" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={editSelectedImageAlt} disabled={!editor.isActive('image')} title="Edit selected image alt text">
            <span className="text-[10px] font-black">ALT</span>
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M17 10H3M21 6H3M21 14H3M17 18H3" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align Center">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M18 10H6M21 6H3M21 14H3M18 18H6" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M21 10H7M21 6H3M21 14H3M21 18H7" /></svg>
          </ToolbarButton>
          <div className="mx-1 h-5 w-px bg-slate-200" />
          <ToolbarButton onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M5 12h14" /></svg>
          </ToolbarButton>
          <ToolbarButton onClick={() => editor.chain().focus().setHardBreak().run()} title="Hard Break">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path d="M19 4v6M5 10l-3-3 3-3M5 10v4a2 2 0 002 2h10" /></svg>
          </ToolbarButton>
        </div>
      )}

      <div className="flex min-h-0 flex-1">
        {/* Main Content */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-[780px] px-5 py-10 sm:px-8">
            <input value={title} onChange={(e) => handleTitleChange(e.target.value)}
              className="w-full border-none bg-transparent text-[40px] font-bold leading-tight text-slate-900 outline-none placeholder:text-slate-300"
              placeholder="Add title" />
            <div className="mt-2 border-b border-slate-100 pb-6">
              <input value={slug} onChange={(e) => setSlug(e.target.value)}
                className="w-full border-none bg-transparent text-sm text-slate-400 outline-none placeholder:text-slate-300"
                placeholder="post-url-slug" />
            </div>
            <div className="mt-4">
              <EditorContent editor={editor} />
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        {showSidebar && (
          <aside className="w-[280px] shrink-0 border-l border-slate-200 bg-white overflow-y-auto hidden md:block">
            <div className="flex border-b border-slate-200">
              <button onClick={() => setRightTab('post')} className={`flex-1 py-2.5 text-xs font-bold ${rightTab === 'post' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>Post</button>
              <button onClick={() => setRightTab('seo')} className={`flex-1 py-2.5 text-xs font-bold ${rightTab === 'seo' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-slate-700'}`}>SEO</button>
            </div>

            {rightTab === 'post' && (
              <div className="p-4 space-y-0">
                <SidebarSection title="Status & visibility">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Status</span>
                    <span className="flex items-center gap-1 text-sm font-medium text-slate-800">
                      <span className={`h-2 w-2 rounded-full ${published ? 'bg-emerald-500' : 'bg-amber-500'}`} />
                      {published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-600">Publish</span>
                    <label className="flex items-center gap-2">
                      <input type="checkbox" checked={published} onChange={(e) => setPublished(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
                      <span className="text-sm font-medium text-slate-800">{published ? 'Published' : 'Draft'}</span>
                    </label>
                  </div>
                  <div>
                    <label className="text-sm font-bold text-slate-700">Publish Date</label>
                    <input type="datetime-local" value={publishDate} onChange={(e) => setPublishDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20" />
                    <p className="mt-1 text-xs text-slate-400">Leave empty to publish immediately</p>
                  </div>
                </SidebarSection>

                <SidebarSection title="Featured image">
                  {featuredImage ? (
                    <div className="relative">
                      <img src={featuredImage} alt="" className="w-full rounded-lg object-cover" />
                      <button onClick={() => setFeaturedImage('')}
                        className="absolute top-2 right-2 rounded-full bg-white/90 p-1 text-red-500 shadow hover:bg-white">
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-2">
                    <label className="flex cursor-pointer flex-col items-center rounded-lg border-2 border-dashed border-slate-300 p-5 hover:border-blue-400 hover:bg-blue-50/30">
                      <svg className="mb-2 h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span className="text-xs font-semibold text-slate-500">Set featured image</span>
                      <input type="file" accept="image/*" onChange={uploadFeaturedImage} className="sr-only" />
                    </label>
                    <button type="button" onClick={() => openMediaPicker('featured')} className="w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-700 hover:bg-blue-100">
                      Choose from media library
                    </button>
                    </div>
                  )}
                </SidebarSection>

                {showMediaPicker && (
                  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-900/50 p-4">
                    <div className="max-h-[80vh] w-full max-w-2xl overflow-hidden rounded-xl bg-white shadow-2xl">
                      <div className="flex items-center justify-between border-b p-4">
                        <h2 className="font-bold text-slate-800">{mediaPickerMode === 'content' ? 'Insert image from media library' : 'Choose featured image'}</h2>
                        <button type="button" onClick={() => setShowMediaPicker(false)} className="text-xl text-slate-400 hover:text-slate-700">×</button>
                      </div>
                      <div className="max-h-[65vh] overflow-y-auto p-4">
                        {mediaLoading ? <p className="py-8 text-center text-sm text-slate-400">Loading media...</p> : mediaItems.length === 0 ? <p className="py-8 text-center text-sm text-slate-400">No media files found. Upload an image first.</p> : <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{mediaItems.map((item) => <button type="button" key={item.id} onClick={() => selectMedia(item)} className="overflow-hidden rounded-lg border border-slate-200 text-left hover:border-blue-500 hover:ring-2 hover:ring-blue-200"><img src={item.url} alt={item.alt_text || ''} className="aspect-video w-full object-cover" /><span className="block truncate p-2 text-xs text-slate-600">{item.alt_text || 'Untitled'}</span></button>)}</div>}
                      </div>
                    </div>
                  </div>
                )}

                <button onClick={() => setShowExcerpt(!showExcerpt)}
                  className="flex w-full items-center justify-between border-b border-slate-200 py-3 text-sm font-bold text-slate-800">
                  Excerpt
                  <svg className={`h-4 w-4 text-slate-400 transition-transform ${showExcerpt ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>
                {showExcerpt && (
                  <div className="pb-4">
                    <textarea value={excerpt} onChange={(e) => setExcerpt(e.target.value)} rows={3}
                      className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20" placeholder="Write a meta description (120-160 chars)..." />
                    <p className="mt-1 text-xs text-slate-400">{(excerpt || '').length} / 160</p>
                  </div>
                )}

                <SidebarSection title="Category">
                  <select value={category} onChange={(e) => setCategory(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20">
                    <option value="">Select category</option>
                    {categories.map((c) => <option key={c.id} value={c.slug}>{c.name}</option>)}
                  </select>
                </SidebarSection>

                <SidebarSection title="Focus Keyword">
                  <input value={keyword} onChange={(e) => setKeyword(e.target.value)}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20" placeholder="e.g. best ai tools" />
                </SidebarSection>
              </div>
            )}

            {rightTab === 'seo' && (
              <div className="p-4">
                <div className="mb-4 flex items-center justify-between">
                  <span className={`text-2xl font-black ${scoreColor}`}>{seoScore.score}</span>
                  <span className="text-xs text-slate-500">/ 100</span>
                </div>
                <div className="mb-5 h-2 overflow-hidden rounded-full bg-slate-200">
                  <div className={`h-full transition-all ${seoScore.score >= 80 ? 'bg-emerald-500' : seoScore.score >= 60 ? 'bg-amber-500' : 'bg-red-500'}`}
                    style={{ width: `${seoScore.score}%` }} />
                </div>
                <div className="space-y-3">
                  {seoScore.items.map((item, i) => (
                    <div key={i} className="flex items-start gap-2">
                      <span className={`mt-0.5 h-4 w-4 shrink-0 rounded-full flex items-center justify-center text-[10px] font-bold ${item.ok ? 'bg-emerald-100 text-emerald-600' : 'bg-red-100 text-red-600'}`}>
                        {item.ok ? '✓' : '✗'}
                      </span>
                      <div>
                        <p className="text-xs font-bold text-slate-700">{item.label}</p>
                        <p className="text-xs text-slate-500">{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </aside>
        )}
      </div>

      {/* Bottom bar (mobile) */}
      <div className="flex shrink-0 items-center justify-between border-t border-slate-200 bg-white px-4 py-2 md:hidden">
        <button onClick={() => handleSave(false)} disabled={saving}
          className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
          Draft
        </button>
        <button onClick={() => handleSave(true)} disabled={saving}
          className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">
          {saving ? 'Saving...' : isEdit ? 'Update' : 'Publish'}
        </button>
      </div>
      </div>
    </>
  )
}

function SidebarSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-slate-200 py-3">
      <h4 className="mb-2 text-sm font-bold text-slate-800">{title}</h4>
      {children}
    </div>
  )
}

