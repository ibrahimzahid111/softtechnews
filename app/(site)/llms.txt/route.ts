import { NextResponse } from 'next/server'
import { SITE, SITE_URL } from '@/lib/site'

export const revalidate = 86400

export async function GET() {
  const body = `# [Softtechnews](${SITE_URL})

> Independent technology publication covering software, artificial intelligence, apps, and the future of computing.

## About

Softtechnews publishes technology and AI tutorials, tool reviews, and step-by-step guides. Visit the [homepage](${SITE_URL}) or browse the [article archive](${SITE_URL}/blog).

## Main Pages

- [Articles](${SITE_URL}/blog): All published tutorials, reviews, and guides.
- [Artificial Intelligence](${SITE_URL}/category/artificial-intelligence): AI tools, comparisons, and practical guides.
- [Software](${SITE_URL}/category/software): Software tutorials, reviews, and recommendations.
- [Apps](${SITE_URL}/category/apps): Mobile, desktop, and web application guides.
- [Comparisons](${SITE_URL}/category/comparisons): Technology and software comparisons.
- [About Softtechnews](${SITE_URL}/about-us): Information about the publication.
- [Contact](${SITE_URL}/contact-us): Contact the editorial team.

## Contact

- [Website](${SITE_URL})
- [Email](mailto:${SITE.email})

## Details

- Author: Ibrahim
- Founded: 2026
- Language: English
- Format: Articles, tutorials, reviews, and guides
`

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400',
    },
  })
}
