-- Speeds up related-post and category queries used by article pages.
create index if not exists posts_category_published_published_at_idx
  on public.posts (category, published, published_at desc);
