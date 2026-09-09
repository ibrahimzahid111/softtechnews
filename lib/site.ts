/**
 * Single source of truth for site-wide constants.
 */

export const SITE_URL = 'https://softtechnews.com'

export const SITE = {
  name: 'Softtechnews',
  title: 'Softtechnews — Tech News & Insights',
  description:
    'Your source for the latest in technology, software development, and tech industry news.',
  url: SITE_URL,
  locale: 'en_US',
  twitter: '@softtechnews',
  email: 'mali24121974@gmail.com',
} as const

export const NAV_LINKS = [
  { href: '/blog', label: 'Articles' },
  { href: '/category/artificial-intelligence', label: 'AI' },
  { href: '/category/software', label: 'Software' },
  { href: '/category/apps', label: 'Apps' },
  { href: '/category/comparisons', label: 'Comparisons' },
  { href: '/about-us', label: 'About Us' },
] as const

export function absoluteUrl(path = ''): string {
  if (!path) return SITE_URL
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}
