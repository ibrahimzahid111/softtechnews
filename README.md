# Softtechnews

A tech blog built with Next.js 14+ (App Router), TypeScript, Tailwind CSS, and Supabase.

# Setup

1. Clone the repository and navigate to the project directory:

```bash
cd softtechnews
npm install
```

2. Configure environment variables in `.env.local`:

```
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

3. Set up your Supabase database using the schema in `supabase-schema.sql`.

4. Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site.

## Project Structure

- `app/` — Next.js App Router pages and layouts
- `components/` — Reusable UI components (Header, Footer, PostCard, Pagination)
- `lib/supabase.ts` — Supabase client instance
- `types/database.ts` — TypeScript interfaces for Supabase tables

## Pages

- `/` — Homepage with latest published posts
- `/blog` — Paginated blog listing
- `/blog/[slug]` — Single post page (SSG with `generateStaticParams`)
- `/category/[slug]` — Posts filtered by category
- `/sitemap.xml` — Dynamic sitemap generated from posts
- `/robots.txt` — Dynamic robots.txt
- `/about` — About page
- `/contact` — Contact page
# Softtechnews

Built with TypeScript, React 19, Next.js 16, Tailwind CSS, and Prisma.

## Database

Prisma connects to the existing Supabase PostgreSQL database through `DATABASE_URL`. Copy `.env.example` to `.env.local`, use the connection string from Supabase **Project Settings > Database**, and replace `DB_PASSWORD` with the database password.

Supabase Storage is retained for image uploads; application database reads and writes use Prisma.

```powershell
npm install
npm run prisma:generate
npm run dev
```
