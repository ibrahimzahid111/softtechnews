import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'About Softtechnews',
  description:
    'Learn about Softtechnews, our story, editorial values, and commitment to clear and trustworthy technology coverage.',
  alternates: { canonical: '/about-us' },
}

const COVERAGE = [
  {
    title: 'Artificial Intelligence',
    description: 'Practical AI guides that explain useful tools, everyday workflows, and important concepts in plain language.',
    href: '/category/artificial-intelligence',
  },
  {
    title: 'Software',
    description: 'Software tutorials and guides that help you learn features, solve common problems, and choose tools with confidence.',
    href: '/category/software',
  },
  {
    title: 'Apps',
    description: 'App guides for discovering useful mobile and desktop apps for work, study, creativity, and everyday tasks.',
    href: '/category/apps',
  },
  {
    title: 'Comparisons',
    description: 'Technology and software comparisons that make the strengths, limits, and best use cases of different tools easier to understand.',
    href: '/category/comparisons',
  },
]

export default function AboutPage() {
  return (
    <div>
      <section className="overflow-hidden border-b border-slate-200 bg-[#f7f5ff]">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-16 lg:px-12">
          <div className="relative grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:gap-20">
            <div>
              <p className="text-sm font-black uppercase tracking-[0.18em] text-brand-700">About SoftTechNews</p>
              <h1 className="mt-5 max-w-3xl text-3xl font-black leading-[1.06] tracking-[-0.04em] text-slate-950 sm:text-6xl">
            Practical technology tutorials for everyday users.
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-slate-600 sm:mt-7 sm:text-lg sm:leading-8">
            SoftTechNews, also known as Soft Tech News, helps beginners, students, creators, small
            business owners, and anyone looking for practical technology help. We publish clear
            technology tutorials, software guides, AI guides, app guides, Windows tips, and
            technology comparisons without unnecessary jargon.
              </p>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-bold text-slate-700">
                <Link href="/category/artificial-intelligence" className="transition hover:text-brand-700">AI guides <span className="text-brand-500">↗</span></Link>
                <Link href="/category/software" className="transition hover:text-brand-700">Software tutorials <span className="text-brand-500">↗</span></Link>
                <Link href="/category/comparisons" className="transition hover:text-brand-700">Smart comparisons <span className="text-brand-500">↗</span></Link>
              </div>
            </div>
            <div className="relative hidden min-h-[270px] overflow-hidden border-l-4 border-brand-500 bg-white p-8 shadow-[12px_12px_0_0_rgba(79,70,229,0.12)] lg:block">
              <span className="text-xs font-black uppercase tracking-[0.18em] text-brand-600">Our approach</span>
              <div className="mt-10 space-y-5">
                <p className="text-3xl font-black tracking-tight text-slate-950">Clear answers.</p>
                <p className="text-3xl font-black tracking-tight text-brand-600">Useful context.</p>
                <p className="text-3xl font-black tracking-tight text-slate-950">Practical next steps.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[280px_1fr] lg:gap-24">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">The idea behind the site</p>
              <h2 className="mt-3 text-2xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">About SoftTechNews</h2>
            </div>
            <div className="pt-1 sm:pt-2">
              <div className="space-y-5 text-base leading-7 text-slate-600 sm:space-y-6 sm:text-[1.05rem] sm:leading-8">
            <p>
              Technology can be useful and empowering, but finding a straightforward answer is
              not always easy. SoftTechNews brings useful information together in one readable
              place, from learning how to use a new app to improving a Windows laptop or
              comparing software before you choose it.
            </p>
            <p>
              Our goal is to make technology easier to understand and apply. Each guide aims to
              give readers a clear explanation, practical step-by-step instructions, and enough
              context to decide what to do next. We focus on technology tutorials and how-to
              guides that are useful beyond a single headline or product announcement.
            </p>
            <p>
              Our content is written for people who want practical results: a student learning a
              new tool, a creator improving a workflow, a small business owner choosing software,
              or a beginner solving a day-to-day computer problem. We explain the important
              details while keeping the next step easy to find.
            </p>
            <p>
              When a topic calls for verification, we research it and consult official
              documentation or primary sources where available. For example, readers can also
              refer to the official <a href="https://openai.com/" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">OpenAI</a>, <a href="https://www.anthropic.com/" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">Anthropic</a>, and <a href="https://support.microsoft.com/" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">Microsoft Support</a> resources when they need first-party details. Our purpose is to help readers make informed decisions, not to make every tool sound right for everyone.
            </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="border-y border-slate-200 bg-[#fbfbfd]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-20 lg:px-12">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Explore the site</p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">What We Cover</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-slate-500">Useful guidance for learning, working, creating, and making better software decisions.</p>
          </div>
          <div className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
            {COVERAGE.map((item) => (
              <div key={item.title} className="border-t border-slate-300 pt-5 transition-colors hover:border-brand-500">
                <h3 className="font-extrabold text-slate-950"><Link href={item.href} className="hover:text-brand-700">{item.title}</Link></h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{item.description}</p>
                <Link href={item.href} className="mt-5 inline-flex text-xs font-extrabold text-brand-700 hover:text-brand-900">Explore topic <span className="ml-1" aria-hidden="true">→</span></Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f7f5ff]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-8 sm:py-16 lg:px-12">
          <div className="grid gap-10 lg:grid-cols-[250px_1fr] lg:gap-20">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">A good place to begin</p>
              <h2 className="mt-3 text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Start With Our Guides</h2>
            </div>
            <div className="border-l-4 border-brand-500 bg-white p-7 shadow-[10px_10px_0_0_rgba(79,70,229,0.1)] sm:p-10">
              <div className="space-y-6 text-base leading-8 text-slate-700">
            <p>
              New to SoftTechNews? Start with our <Link href="/blog/best-ai-for-beginners-chatgpt-claude-gemini" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">AI guide for beginners</Link>, learn <Link href="/blog/how-to-speed-up-windows-laptop" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">how to speed up a Windows laptop</Link>, or follow our <Link href="/blog/how-to-use-canva-for-beginners" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">Canva tutorial for beginners</Link>. These practical tech tutorials are designed to help you learn a tool, solve a problem, or choose your next app with less guesswork.
            </p>
            <p>
              Explore our <Link href="/category/artificial-intelligence" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">AI guides</Link>, <Link href="/category/software" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">software tutorials</Link>, <Link href="/category/apps" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">app guides</Link>, and <Link href="/category/comparisons" className="font-semibold text-brand-700 underline decoration-brand-300 underline-offset-2 hover:text-brand-900">software comparisons</Link> to find your next useful read.
            </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-8 sm:py-16 lg:px-12">
        <div className="flex flex-col justify-between gap-6 pt-1 sm:flex-row sm:items-center sm:pt-2">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-brand-600">Have a question?</p>
            <h2 className="mt-3 text-2xl font-black text-slate-950">Get In Touch</h2>
            <p className="mt-2 text-slate-600">Have a question, suggestion, or story idea? We would love to hear from you.</p>
          </div>
          <Link href="/contact-us" className="inline-flex w-full shrink-0 items-center justify-center rounded-xl bg-brand-600 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-brand-600/20 hover:bg-brand-700 sm:w-auto">
            Contact Us <span className="ml-2" aria-hidden="true">&rarr;</span>
          </Link>
        </div>
      </section>
    </div>
  )
}
