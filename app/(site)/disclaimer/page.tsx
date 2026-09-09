import type { Metadata } from 'next'
import Link from 'next/link'
import { SITE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Disclaimer',
  description: 'Read the disclaimer for Softtechnews. Learn about the limitations of the information provided on our website.',
  alternates: { canonical: '/disclaimer' },
}

const SECTIONS = [
  {
    title: 'General Information',
    content:
      'The information provided on Softtechnews.com is for general informational purposes only. All content on this website is published in good faith and for general information purposes. Softtechnews makes no warranties about the completeness, reliability, and accuracy of this information.',
  },
  {
    title: 'External Links',
    content:
      'This website may contain links to external websites that are not provided or maintained by Softtechnews. We do not guarantee the accuracy, relevance, timeliness, or completeness of any information on these external websites.',
  },
  {
    title: 'Professional Advice',
    content:
      'The content on Softtechnews.com is not intended to be a substitute for professional advice. Always consult with a qualified professional before making any decisions based on the information found on this website.',
  },
  {
    title: 'Technology Updates',
    content:
      'Technology changes rapidly. While we strive to keep our content current and accurate, information on this site may become outdated. Readers are encouraged to verify any information before relying on it.',
  },
  {
    title: 'User Responsibility',
    content:
      'Your use of this website and reliance on any information provided is solely at your own risk. Softtechnews shall not be liable for any losses or damages arising from the use of this website.',
  },
  {
    title: 'Consent',
    content:
      'By using our website, you hereby consent to our disclaimer and agree to its terms.',
  },
]

export default function DisclaimerPage() {
  return (
    <div className="bg-white">
      <header className="border-b border-slate-200">
        <div className="mx-auto max-w-4xl px-5 py-14 sm:px-8 lg:px-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">Legal</p>
          <h1 className="mt-3 text-4xl font-black text-slate-950 sm:text-5xl">Disclaimer</h1>
          <p className="mt-4 text-sm text-slate-500">Effective date: August 13, 2026</p>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
            This disclaimer governs your use of {SITE.name}. By using this website, you accept this
            disclaimer in full.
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
              For questions about this disclaimer, email{' '}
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
