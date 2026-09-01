import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const corrupted = await prisma.$queryRawUnsafe<Array<{ id: string; slug: string; title: string }>>(
    `SELECT id, slug, title FROM posts WHERE id !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'`
  )

  if (corrupted.length === 0) {
    console.log('No corrupted posts found.')
    return
  }

  for (const post of corrupted) {
    console.log(`Deleting corrupted post: id=${post.id} slug=${post.slug}`)
    await prisma.$executeRawUnsafe(`DELETE FROM post_tags WHERE post_id = $1`, post.id).catch(() => {})
    await prisma.$executeRawUnsafe(`DELETE FROM post_images WHERE post_id = $1`, post.id).catch(() => {})
    await prisma.$executeRawUnsafe(`DELETE FROM seo_meta WHERE post_id = $1`, post.id).catch(() => {})
    await prisma.$executeRawUnsafe(`DELETE FROM posts WHERE id = $1`, post.id).catch(() => {})
  }

  console.log(`Deleted ${corrupted.length} corrupted post(s).`)
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => { console.error(e); prisma.$disconnect(); process.exit(1) })
