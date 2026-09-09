/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,
  poweredByHeader: false,
  compress: true,
  trailingSlash: false,
  async redirects() {
    return [
      {
        source: '/about',
        destination: '/about-us',
        permanent: true,
      },
      {
        source: '/about/',
        destination: '/about-us',
        permanent: true,
      },
      {
        source: '/contact',
        destination: '/contact-us',
        permanent: true,
      },
      {
        source: '/contact/',
        destination: '/contact-us',
        permanent: true,
      },
      {
        source: '/category/beginner-friendly-software-comparisons',
        destination: '/category/comparisons',
        permanent: true,
      },
      {
        source: '/category/beginner-friendly-software-comparisons/',
        destination: '/category/comparisons',
        permanent: true,
      },
      {
        source: '/category/best-apps-software-for-low-spec-or-old-laptops',
        destination: '/category/software',
        permanent: true,
      },
      {
        source: '/category/best-apps-software-for-low-spec-or-old-laptops/',
        destination: '/category/software',
        permanent: true,
      },
      {
        source: '/10-hidden-windows-11-settings-that-make-laptop-faster',
        destination: '/blog/10-hidden-windows-11-settings-that-make-laptop-faster',
        permanent: true,
      },
      {
        source: '/10-hidden-windows-11-settings-that-make-laptop-faster/',
        destination: '/blog/10-hidden-windows-11-settings-that-make-laptop-faster',
        permanent: true,
      },
      {
        source: '/google-docs-tips-and-tricks',
        destination: '/blog/google-docs-vs-microsoft-word',
        permanent: true,
      },
      {
        source: '/google-docs-tips-and-tricks/',
        destination: '/blog/google-docs-vs-microsoft-word',
        permanent: true,
      },
    ]
  },
  images: {
    // Let Next resize and modernize CMS images before sending them to mobile
    // devices. The remote patterns below allow Supabase Storage URLs safely.
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 60 * 60 * 24 * 30,
    deviceSizes: [640, 750, 828, 1080, 1200, 1920],
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**.supabase.co',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '**.supabase.storage.googleapis.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return [
      {
        source: '/images/:path*',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
    ]
  },
}

module.exports = nextConfig
