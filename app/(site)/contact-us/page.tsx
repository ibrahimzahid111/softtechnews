import type { Metadata } from 'next'
import ContactForm from '@/components/ContactForm'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact Us',
  description: 'Contact the Softtechnews team with questions, feedback, tips, or partnership enquiries.',
  alternates: { canonical: '/contact-us' },
}

export default function ContactPage() {
  return (
    <div className="bg-white">
      <section className="border-b border-slate-200">
        <div className="mx-auto max-w-6xl px-5 py-14 sm:px-8 sm:py-16 lg:px-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Contact</p>
          <h1 className="mt-3 text-4xl font-black text-slate-950 sm:text-5xl">Let&apos;s talk</h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            Have a question, suggestion, news tip, or business enquiry? Send us a message and we
            will get back to you as soon as possible.
          </p>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-12 px-5 py-14 sm:px-8 lg:grid-cols-[300px_1fr] lg:gap-20 lg:px-12">
        <aside>
          <h2 className="text-lg font-extrabold text-slate-950">Contact information</h2>
          <p className="mt-3 text-sm leading-6 text-slate-500">
            You can use the form or email us directly. Please include enough detail so we can
            respond effectively.
          </p>
          <div className="mt-7 border-t border-slate-200 pt-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Email</p>
            <a href={`mailto:${SITE.email}`} className="mt-2 block break-all text-sm font-semibold text-brand-600 hover:text-brand-700">
              {SITE.email}
            </a>
          </div>
        </aside>

        <ContactForm />
      </section>
    </div>
  )
}
