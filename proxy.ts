import { NextRequest, NextResponse } from 'next/server'

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  const legacyRedirects: Record<string, string> = {
    '/about': '/about-us',
    '/contact': '/contact-us',
    '/category/beginner-friendly-software-comparisons/': '/category/comparisons',
    '/category/best-apps-software-for-low-spec-or-old-laptops/': '/category/software',
    '/10-hidden-windows-11-settings-that-make-laptop-faster/': '/blog/10-hidden-windows-11-settings-that-make-laptop-faster',
    '/google-docs-tips-and-tricks/': '/blog/google-docs-vs-microsoft-word',
  }

  if (legacyRedirects[pathname]) {
    return NextResponse.redirect(new URL(legacyRedirects[pathname], request.url), 301)
  }

  if (pathname.startsWith('/admin')) {
    const session = request.cookies.get('stn-admin-session')?.value
    if (session !== 'active') {
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/admin/:path*',
    '/about',
    '/contact',
    '/category/beginner-friendly-software-comparisons/',
    '/category/best-apps-software-for-low-spec-or-old-laptops/',
    '/10-hidden-windows-11-settings-that-make-laptop-faster/',
    '/google-docs-tips-and-tricks/',
  ],
}
