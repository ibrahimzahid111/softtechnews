-- Profiles (users/roles)
create table if not exists profiles (
  id uuid primary key references auth.users(id),
  full_name text,
  role text default 'author',
  avatar_url text,
  created_at timestamp with time zone default now()
);

-- Tags
create table if not exists tags (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text unique not null
);

-- Post-Tags relation
create table if not exists post_tags (
  post_id uuid,
  tag_id uuid,
  primary key (post_id, tag_id)
);

-- Media Library
create table if not exists media (
  id uuid primary key default gen_random_uuid(),
  url text not null,
  alt_text text,
  uploaded_by uuid,
  created_at timestamp with time zone default now()
);

-- Site Settings
create table if not exists settings (
  key text primary key,
  value text
);

-- Insert admin profile (ignore if exists)
insert into profiles (id, full_name, role)
values ('cfcd3ffd-9153-408b-8eb9-a94b4052b117', 'Ibrahim', 'admin')
on conflict (id) do nothing;
