import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient }

export const isDatabaseEnabled = Boolean(process.env.DATABASE_URL)

function prismaDatabaseUrl() {
  // DATABASE_URL is the runtime connection (usually Supabase's pooler).
  // DIRECT_URL is intended for migrations and may not be reachable from the
  // application host, so do not prefer it for normal Prisma queries.
  const value = process.env.DATABASE_URL || process.env.DIRECT_URL
  if (!value) return undefined
  try {
    const url = new URL(value)
    if (url.hostname.includes('pooler.supabase.com')) url.searchParams.set('pgbouncer', 'true')
    if (!url.searchParams.has('connection_limit')) url.searchParams.set('connection_limit', '5')
    if (!url.searchParams.has('pool_timeout')) url.searchParams.set('pool_timeout', '10')
    return url.toString()
  } catch {
    return value
  }
}

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: prismaDatabaseUrl() ? { db: { url: prismaDatabaseUrl() } } : undefined,
    log: process.env.NODE_ENV === 'development' ? [] : ['error'],
  })

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
