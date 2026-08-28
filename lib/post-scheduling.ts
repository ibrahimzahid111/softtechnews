import { prisma } from './prisma'

const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000

/** Returns the next publish date while keeping at least three days between posts. */
export async function getNextPublishDate(excludeId?: string): Promise<Date> {
  const latest = await prisma.post.findFirst({
    where: { published: true, ...(excludeId ? { id: { not: excludeId } } : {}) },
    orderBy: { published_at: 'desc' },
    select: { published_at: true },
  })

  const now = Date.now()
  const next = latest?.published_at ? latest.published_at.getTime() + THREE_DAYS_MS : now
  return new Date(Math.max(now, next))
}
