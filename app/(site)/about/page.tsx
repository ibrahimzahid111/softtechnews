import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Softtechnews',
  description:
    'Learn about Softtechnews, our story, editorial values, and commitment to clear and trustworthy technology coverage.',
  alternates: { canonical: '/about' },
}

const COVERAGE = [
  {
    title: 'Artificial Intelligence',
    description: 'Breaking down the latest in AI tools, models, and what they mean for everyday users.',
  },
  {
    title: 'Software',
    description: 'In-depth reviews and guides to help you pick the right software for any task.',
  },
  {
    title: 'Apps',
    description: 'Hands-on looks at mobile and desktop apps that simplify your daily routine.',
  },
  {
    title: 'Comparisons',
    description: 'Side-by-side breakdowns that make choosing between similar tools effortless.',
  },
]

export default function AboutPage() {
  return (
    <div>
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 sm:py-20 lg:px-12">
          <p className="text-xs font-extrabold uppercase tracking-wider text-brand-600">About us</p>
          <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight text-slate-950 sm:text-5xl">
            Making technology easier to understand and use.
          </h1>
          <p className="mt-6 max-w-3xl text-lg leading-8 text-slate-600">
            Welcome to Softtechnews, your trusted destination for the latest software insights,
            technology news, and digital solutions. We simplify complex technology to help you
            stay informed and make smarter decisions. Whether you are a tech enthusiast or a
            casual user, we have you covered.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-10 lg:grid-cols-[220px_1fr] lg:gap-16">
          <h2 className="text-2xl font-black text-slate-950">Our Story</h2>
          <div className="space-y-6 text-base leading-8 text-slate-600">
            <p>
              Softtechnews began when our founder realized how overwhelming the technology world
              had become for everyday users. With countless software options, constant updates,
              and rapidly changing trends, people needed a reliable guide. That is exactly what
              we set out to become.
            </p>
            <p>
              Starting as a one-person operation in 2026, we are building a dedicated team of
              technology enthusiasts with one shared goal: making technology work for you, not
              against you. We review software, cover important technology stories, and help
              readers navigate everyday digital challenges.
            </p>
            <p>
              What sets us apart is our commitment to honesty and transparency. We do not simply
              repeat press releases or accept payment for positive reviews. Every article is
              carefully researched and written with our readers&apos; best interests in mind. We are
              here to inform, educate, and empower.
            </p>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
          <h2 className="text-2xl font-black text-slate-950">What We Cover</h2>
          <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
            {COVERAGE.map((item) => (
              <div key={item.title} className="border-t border-slate-200 pt-5">
                <h3 className="font-extrabold text-slate-900">{item.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16 sm:px-8 lg:px-12">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black text-slate-950">Get In Touch</h2>
            <p className="mt-2 text-slate-600">Have a question, suggestion, or story idea? We would love to hear from you.</p>
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center justify-center rounded-xl bg-brand-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700">
            Contact Us <span className="ml-2" aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
