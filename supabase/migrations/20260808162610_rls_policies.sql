-- Disable RLS on all admin tables (auth is handled by Next.js middleware, not Supabase RLS)
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE media ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE seo_meta ENABLE ROW LEVEL SECURITY;
ALTER TABLE settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE post_tags ENABLE ROW LEVEL SECURITY;

-- Allow all operations for anon (server-side API routes use anon key)
CREATE POLICY "Allow all posts" ON posts FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all categories" ON categories FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all media" ON media FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all profiles" ON profiles FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all seo_meta" ON seo_meta FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all settings" ON settings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all tags" ON tags FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all post_tags" ON post_tags FOR ALL USING (true) WITH CHECK (true);
