import { PrismaClient } from '@prisma/client'
import { LOCAL_POSTS } from '../lib/local-content'

const prisma = new PrismaClient()

async function main() {
  console.log(`Pushing ${LOCAL_POSTS.length} articles to database...`)

  for (const post of LOCAL_POSTS) {
    try {
      const existing = await prisma.post.findUnique({ where: { slug: post.slug } })

      if (existing) {
        await prisma.post.update({
          where: { slug: post.slug },
          data: {
            title: post.title,
            excerpt: post.excerpt || '',
            content: post.content,
            featured_image: post.featured_image,
            category: post.category,
            published: true,
            published_at: new Date(post.published_at),
          },
        })
        console.log(`Updated: ${post.slug}`)
      } else {
        await prisma.post.create({
          data: {
            id: crypto.randomUUID(),
            slug: post.slug,
            title: post.title,
            excerpt: post.excerpt || '',
            content: post.content,
            featured_image: post.featured_image,
            category: post.category,
            published: true,
            published_at: new Date(post.published_at),
          },
        })
        console.log(`Created: ${post.slug}`)
      }
    } catch (error) {
      console.error(`Error with ${post.slug}:`, error)
    }
  }

  console.log('Done!')
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
