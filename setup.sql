-- Captures Moments Studio 07 CMS setup for Supabase
-- Run this in Supabase SQL Editor. Never expose the service_role key.
create table if not exists public.site_content (
  id integer primary key check (id = 1),
  content jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.site_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

alter table public.site_content enable row level security;
alter table public.site_admins enable row level security;

drop policy if exists "Studio admins can read their own allow-list row" on public.site_admins;
create policy "Studio admins can read their own allow-list row" on public.site_admins
  for select using (user_id = auth.uid());

drop policy if exists "Public can read published studio content" on public.site_content;
create policy "Public can read published studio content" on public.site_content
  for select using (id = 1);
drop policy if exists "Only studio admins can insert content" on public.site_content;
create policy "Only studio admins can insert content" on public.site_content
  for insert with check (exists (select 1 from public.site_admins a where a.user_id = auth.uid()));
drop policy if exists "Only studio admins can update content" on public.site_content;
create policy "Only studio admins can update content" on public.site_content
  for update using (exists (select 1 from public.site_admins a where a.user_id = auth.uid()))
  with check (exists (select 1 from public.site_admins a where a.user_id = auth.uid()));

-- Create the public bucket for portfolio photos/videos. Uploads are admin-only.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('studio-media', 'studio-media', true, 524288000, array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'])
on conflict (id) do update set public = true;

drop policy if exists "Public can view studio media" on storage.objects;
create policy "Public can view studio media" on storage.objects for select
  using (bucket_id = 'studio-media');
drop policy if exists "Studio admins can upload media" on storage.objects;
create policy "Studio admins can upload media" on storage.objects for insert
  with check (bucket_id = 'studio-media' and exists (select 1 from public.site_admins a where a.user_id = auth.uid()));
drop policy if exists "Studio admins can update media" on storage.objects;
create policy "Studio admins can update media" on storage.objects for update
  using (bucket_id = 'studio-media' and exists (select 1 from public.site_admins a where a.user_id = auth.uid()));
drop policy if exists "Studio admins can delete media" on storage.objects;
create policy "Studio admins can delete media" on storage.objects for delete
  using (bucket_id = 'studio-media' and exists (select 1 from public.site_admins a where a.user_id = auth.uid()));

-- AFTER creating your owner account in Authentication > Users, copy its UUID
-- and run the following, replacing YOUR_AUTH_USER_UUID:
-- insert into public.site_admins (user_id) values ('YOUR_AUTH_USER_UUID') on conflict do nothing;

-- Insert the initial content row once. The website also has built-in fallback content.
insert into public.site_content (id, content) values (1, '{}'::jsonb) on conflict (id) do nothing;
