import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const body = `# Softtechnews

> Independent tech journalism covering software, AI, cybersecurity, and the future of computing.

## About

Softtechnews offers tech and AI tutorials, tool reviews, and step-by-step guides to level up your digital life.

## Content Topics

- Artificial Intelligence: AI tools, comparisons, and practical guides
- Software: Reviews, comparisons, and recommendations
- Cybersecurity: Privacy, online safety, and security news
- Development: Programming, web dev, and developer tools
- Apps: Mobile, desktop, and web applications

## Contact

- Website: https://softtechnews.com
- Email: mali24121974@gmail.com

## Details

- Author: Ibrahim
- Founded: 2026
- Language: English
- Format: Articles, tutorials, and guides
`

  return new NextResponse(body, {
    headers: { 'Content-Type': 'text/plain', 'Cache-Control': 'public, max-age=86400' },
  })
}
