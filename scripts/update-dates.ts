import { prisma } from '../lib/prisma'

async function main() {
  const posts = await prisma.post.findMany({
    orderBy: { published_at: 'desc' },
    select: { id: true, published_at: true },
  })

  console.log(`Found ${posts.length} posts. Updating dates with 3-day gaps (newest first)...`)

  const baseDate = new Date()
  baseDate.setHours(10, 0, 0, 0)

  for (let i = 0; i < posts.length; i++) {
    const newDate = new Date(baseDate)
    newDate.setDate(baseDate.getDate() - i * 3)

    await prisma.post.update({
      where: { id: posts[i].id },
      data: { published_at: newDate },
    })

    console.log(`Post ${i + 1}/${posts.length}: ${newDate.toISOString()}`)
  }

  console.log('Done!')
  await prisma.$disconnect()
}

main().catch((e) => {
  console.error(e)
  prisma.$disconnect()
  process.exit(1)
})
