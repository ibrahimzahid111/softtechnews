'use client'

import { FormEvent, useState } from 'react'

export default function ContactForm() {
  const [submitted, setSubmitted] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')

    const form = event.currentTarget
    const formData = new FormData(form)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      phone: formData.get('phone') as string,
      message: formData.get('message') as string,
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      const result = await res.json()
      if (!res.ok) {
        setError(result.error || 'Failed to send message.')
      } else {
        setSubmitted(true)
        form.reset()
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const inputClass =
    'mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 shadow-soft outline-none placeholder:text-slate-400 focus:border-brand-400 focus:ring-2 focus:ring-brand-500/15'

  return (
    <form onSubmit={handleSubmit} className="grid gap-5 sm:grid-cols-2">
      <div>
        <label htmlFor="contact-name" className="text-sm font-bold text-slate-800">
          Name <span className="text-red-500">*</span>
        </label>
        <input id="contact-name" name="name" type="text" required autoComplete="name" placeholder="Your full name" className={inputClass} />
      </div>

      <div>
        <label htmlFor="contact-email" className="text-sm font-bold text-slate-800">
          Email <span className="text-red-500">*</span>
        </label>
        <input id="contact-email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" className={inputClass} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="contact-phone" className="text-sm font-bold text-slate-800">
          Phone number
        </label>
        <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your phone number" className={inputClass} />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="contact-message" className="text-sm font-bold text-slate-800">
          Message <span className="text-red-500">*</span>
        </label>
        <textarea id="contact-message" name="message" required rows={7} placeholder="How can we help?" className={`${inputClass} resize-y`} />
      </div>

      <div className="flex flex-wrap items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={loading} className="rounded-xl bg-brand-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 transition-colors hover:bg-brand-700 disabled:opacity-50">
          {loading ? 'Sending...' : 'Send Message'}
        </button>
        {submitted && (
          <p role="status" className="text-sm font-semibold text-emerald-600">
            Thank you. Your message has been received.
          </p>
        )}
        {error && (
          <p role="status" className="text-sm font-semibold text-red-600">
            {error}
          </p>
        )}
      </div>
    </form>
  )
}
