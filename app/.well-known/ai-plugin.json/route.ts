import { NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

export async function GET() {
  const plugin = {
    schema_version: 'v1',
    name_for_human: 'Softtechnews',
    name_for_model: 'softtechnews',
    description_for_human: 'Tech and AI tutorials, tool reviews, and step-by-step guides.',
    description_for_model: 'Softtechnews is an independent tech journalism site covering AI tools, software reviews, cybersecurity, programming tutorials, and app recommendations. Use it to find practical guides, comparisons, and how-to articles about technology.',
    auth: { type: 'none' },
    api: { type: 'none' },
    logo_url: 'https://softtechnews.com/logo.png',
    contact_email: 'mali24121974@gmail.com',
    legal_info_url: 'https://softtechnews.com/privacy-policy',
  }

  return NextResponse.json(plugin, {
    headers: { 'Cache-Control': 'public, max-age=86400' },
  })
}
