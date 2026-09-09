import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Learn how Softtechnews collects, uses, and protects visitor information.',
  alternates: { canonical: '/privacy-policy' },
}

const SECTIONS = [
  {
    title: 'Information We Collect',
    content:
      'We may collect information you provide directly, such as your name and email address when you contact us or subscribe to updates. We may also collect limited technical information, including browser type, device type, referring pages, and general usage data.',
  },
  {
    title: 'How We Use Information',
    content:
      'We use information to operate and improve the website, respond to messages, understand which content is useful, maintain security, and send communications you have requested. We do not sell your personal information.',
  },
  {
    title: 'Cookies and Analytics',
    content:
      'Softtechnews may use cookies and privacy-conscious analytics to remember preferences, measure website performance, and understand general traffic patterns. You can control or disable cookies through your browser settings.',
  },
  {
    title: 'Third-Party Services',
    content:
      'Some pages may contain links, embedded content, advertising, or services provided by third parties. Those services operate under their own privacy policies, and we recommend reviewing them before providing personal information.',
  },
  {
    title: 'Data Security and Retention',
    content:
      'We use reasonable safeguards to protect the information under our control. Information is retained only for as long as necessary to provide the relevant service, meet legal requirements, resolve disputes, or maintain security.',
  },
  {
    title: 'Your Choices and Rights',
    content:
      'You may ask to access, correct, or delete personal information you have provided to us. You may also unsubscribe from optional email communications at any time by using the unsubscribe link or contacting us.',
  },
  {
    title: 'Children\'s Privacy',
    content:
      'Softtechnews is not directed to children under 13, and we do not knowingly collect personal information from children. Please contact us if you believe a child has provided personal information through the website.',
  },
  {
    title: 'Changes to This Policy',
    content:
      'We may update this Privacy Policy when our website, services, or legal obligations change. The latest version and its effective date will always be published on this page.',
  },
]

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:px-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Legal</p>
          <h1 className="mt-3 text-4xl font-black text-slate-950 sm:text-5xl">Privacy Policy</h1>
          <p className="mt-4 text-sm text-slate-500">Effective date: August 5, 2026</p>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
            This policy explains how {SITE.name} handles information when you visit our website,
            contact us, or use our services.
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:px-12">
        <div className="space-y-10">
          {SECTIONS.map((section) => (
            <section key={section.title} className="border-t border-slate-200 pt-7">
              <h2 className="text-xl font-extrabold text-slate-950">{section.title}</h2>
              <p className="mt-3 leading-7 text-slate-600">{section.content}</p>
            </section>
          ))}

          <section className="border-t border-slate-200 pt-7">
            <h2 className="text-xl font-extrabold text-slate-950">Contact Us</h2>
            <p className="mt-3 leading-7 text-slate-600">
              For privacy questions or requests, email{' '}
              <a className="font-semibold text-brand-600 hover:text-brand-700" href={`mailto:${SITE.email}`}>
                {SITE.email}
              </a>{' '}
              or use our <Link className="font-semibold text-brand-600 hover:text-brand-700" href="/contact-us">contact page</Link>.
            </p>
          </section>
        </div>
      </main>
    </div>
  )
}
