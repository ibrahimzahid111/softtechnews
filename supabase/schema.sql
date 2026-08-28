-- Profiles (users/roles)
create table profiles (
  id uuid primary key references auth.users(id),
  full_name text,
  role text default 'author',
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- Categories
create table categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

-- Posts
create table posts (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique not null,
  content text not null,
  excerpt text,
  featured_image text,
  category_id uuid references categories(id),
  author_id uuid references profiles(id),
  status text default 'draft',
  published_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  updated_at timestamp with time zone default now()
);

-- Tags
create table tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

-- Post-Tags relation
create table post_tags (
  post_id uuid references posts(id),
  tag_id uuid references tags(id),
  primary key (post_id, tag_id)
);

-- SEO Meta
create table seo_meta (
  id uuid primary key default gen_random_uuid(),
  post_id uuid references posts(id),
  meta_title text,
  meta_description text,
  focus_keyword text,
  seo_score int,
  og_image text
);

-- Media Library
create table media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt_text text,
  uploaded_by uuid references profiles(id),
  created_at timestamp with time zone default now()
);

-- Site Settings
create table settings (
  key text primary key,
  value text
);

-- Insert admin profile
insert into profiles (id, full_name, role)
values ('cfcd3ffd-9153-408b-8eb9-a94b4052b117', 'Ibrahim', 'admin');
