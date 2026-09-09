import Link from 'next/link'
import Image from 'next/image'
import { SITE } from '@/lib/site'

const COMPANY_LINKS = [
  { href: '/about-us', label: 'About Us' },
  { href: '/contact-us', label: 'Contact Us' },
]

const SUPPORT_LINKS = [
  { href: '/privacy-policy', label: 'Privacy Policy' },
  { href: '/disclaimer', label: 'Disclaimer' },
]

const FOOTER_CATEGORIES = [
  { slug: 'artificial-intelligence', name: 'Artificial Intelligence' },
  { slug: 'apps', name: 'Apps' },
  { slug: 'software', name: 'Software' },
  { slug: 'comparisons', name: 'Comparisons' },
]

export default function Footer() {
  const categories = FOOTER_CATEGORIES

  const linkClass = 'text-sm text-gray-300 transition-colors hover:text-white'
  const headingClass = 'mb-5 text-sm font-bold text-white'

  return (
    <footer className="mt-8 bg-[#07101f] text-gray-300">
      <div className="mx-auto max-w-[1360px] px-5 py-16 sm:px-8 lg:px-12">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:pr-8">
            <Link href="/" className="group relative inline-flex items-center gap-2 pr-1 transition-all duration-500 hover:scale-105">
              {/* High-level dark mode logo emblem + title styling */}
              <div className="flex items-center gap-2">
                <Image
                  src="/favicon-icon.png"
                  alt="STN Icon"
                  width={34}
                  height={34}
                  className="h-8 w-8 object-contain drop-shadow-[0_0_12px_rgba(59,130,246,0.6)] animate-logo-float transition-all duration-500 group-hover:scale-110"
                />
                <span className="font-[family-name:var(--font-space-grotesk)] whitespace-nowrap text-base sm:text-[1.0625rem] font-bold tracking-tight text-white transition-colors group-hover:text-blue-400">
                  Soft<span className="inline-block bg-gradient-to-r from-blue-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent italic pr-0.5">TechNews</span>
                </span>
              </div>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-relaxed text-gray-300">
              Independent tech journalism. We cover software, AI, cybersecurity, and the future of
              computing with integrity.
            </p>
            <div className="mt-6 flex items-center gap-2.5">
              <a href="https://www.pinterest.com/softtechnews" rel="noopener noreferrer" target="_blank" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-gray-300 transition-colors hover:bg-[#e60023] hover:text-white" aria-label={`${SITE.name} on Pinterest`} title="Pinterest">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.04 2C6.58 2 3.9 5.91 3.9 9.17c0 2.49.94 4.7 2.96 5.53.33.14.63 0 .73-.36.07-.25.23-.9.3-1.17.1-.36.06-.48-.2-.79-.58-.69-.95-1.58-.95-2.85 0-3.67 2.74-6.96 7.14-6.96 3.89 0 6.03 2.38 6.03 5.55 0 4.18-1.85 7.71-4.6 7.71-1.52 0-2.66-1.26-2.29-2.8.44-1.84 1.28-3.82 1.28-5.15 0-1.19-.64-2.18-1.96-2.18-1.55 0-2.8 1.61-2.8 3.76 0 1.37.46 2.3.46 2.3l-1.87 7.92c-.55 2.35-.08 5.23-.04 5.52.03.17.24.21.34.08.14-.18 1.94-2.4 2.55-4.62.17-.63.99-3.88.99-3.88.49.93 1.92 1.75 3.44 1.75 4.53 0 7.6-4.13 7.6-9.65C23 5.07 19.47 2 12.04 2z" /></svg>
              </a>
              <a href="https://www.tiktok.com/@softtechnews" rel="noopener noreferrer" target="_blank" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-gray-300 transition-colors hover:bg-white hover:text-black" aria-label={`${SITE.name} on TikTok`} title="TikTok">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 11-2-2.75v-3.5a6.33 6.33 0 105.45 6.25V8.73a8.2 8.2 0 004.77 1.52V6.81c-.34 0-.67-.04-1-.12z" /></svg>
              </a>
              <a href="https://facebook.com/people/Softtechnews/61590820010971" rel="noopener noreferrer" target="_blank" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-gray-300 transition-colors hover:bg-[#1877f2] hover:text-white" aria-label={`${SITE.name} on Facebook`} title="Facebook">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.414c0-3.025 1.792-4.697 4.533-4.697 1.313 0 2.686.236 2.686.236v2.973h-1.513c-1.49 0-1.956.931-1.956 1.887v2.26h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z" /></svg>
              </a>
              <a href="https://www.instagram.com/softtechnews1" rel="noopener noreferrer" target="_blank" className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-gray-300 transition-colors hover:bg-[#e1306c] hover:text-white" aria-label={`${SITE.name} on Instagram`} title="Instagram">
                <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.16c3.2 0 3.58.01 4.85.07 3.25.15 4.77 1.69 4.92 4.92.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.15 3.23-1.67 4.77-4.92 4.92-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-3.26-.15-4.77-1.7-4.92-4.92-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85C2.38 3.92 3.9 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16zM12 0C8.74 0 8.33.01 7.05.07 2.7.27.27 2.69.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.36 2.63 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.35-.2 6.78-2.62 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.69 21.3.27 16.95.07 15.67.01 15.26 0 12 0zm0 5.84A6.16 6.16 0 1012 18.16 6.16 6.16 0 0012 5.84zm0 10.16a4 4 0 110-8 4 4 0 010 8zm6.41-11.84a1.44 1.44 0 101.44 1.44 1.44 1.44 0 00-1.44-1.44z" /></svg>
              </a>
            </div>
          </div>

          {categories.length > 0 && (
            <div>
              <h2 className={headingClass}>Topics</h2>
              <ul className="space-y-3">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <Link href={`/category/${category.slug}`} className={linkClass}>
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className={headingClass}>Company</h2>
            <ul className="space-y-3">
              {COMPANY_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/blog" className={linkClass}>
                  All Articles
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={headingClass}>Support</h2>
            <ul className="space-y-3">
              {SUPPORT_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={linkClass}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-14 border-t border-white/10 pt-8 text-center">
          <p className="text-xs text-gray-300">
            &copy; 2026 Flunton · Built by{' '}
            <a
              href="https://techzonemedia.com/"
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-white"
            >
              Techzonemedia
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
