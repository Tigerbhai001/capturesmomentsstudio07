-- Captures Moments Studio 07
-- Run this entire script in Supabase SQL Editor after creating the project.
-- Create the owner Auth user first (Authentication > Users), using the email
-- kailashchaudhary752@gmail.com, then run this script.
-- The frontend uses only the publishable/anon key. Never put service_role keys here.

create extension if not exists pgcrypto;

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  icon text default '✦',
  short_description text,
  description text,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.packages (
  id uuid primary key default gen_random_uuid(),
  service_id uuid not null references public.services(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12,2) not null default 0 check (price >= 0),
  duration text,
  features jsonb not null default '[]'::jsonb check (jsonb_typeof(features)='array'),
  deliverables jsonb not null default '[]'::jsonb check (jsonb_typeof(deliverables)='array'),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.portfolio_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.portfolio_categories(id) on delete restrict,
  media_type text not null check (media_type in ('image','video')),
  media_url text not null,
  poster_url text,
  caption text,
  sort_order integer not null default 0,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default 'null'::jsonb,
  updated_at timestamptz not null default now()
);

-- Seed only service definitions and empty portfolio categories.
-- No package prices or fake client portfolio are inserted.
insert into public.services (slug,name,icon,short_description,description,sort_order) values
('wedding','Wedding','💍','Wedding day coverage and candid moments.','Thoughtfully captured wedding-day stories, real emotions and the moments in between.',1),
('pre-wedding','Pre-Wedding','♡','Couple stories and cinematic reels.','A relaxed visual story celebrating your connection before the wedding.',2),
('photography','Photography','◉','Portraits, products and moments.','Photography coverage for portraits, products, celebrations and meaningful details.',3),
('videography','Videography','▣','Short-form and event videos.','Clean, engaging video coverage for events and social-first storytelling.',4),
('cinematography','Cinematography','✧','Cinematic visual storytelling.','A considered cinematic approach to movement, light and atmosphere.',5),
('film-making','Film Making','▤','Creative films and highlights.','Creative event films and highlight stories built around your brief.',6),
('vehicle-booking-shoot','Vehicle Booking Shoot','🚘','Vehicle booking and handover content.','A memorable capture of the vehicle booking and handover experience.',7),
('vehicle-delivery-shoot','Vehicle Delivery Shoot','🚘','Delivery day memories.','Celebrate and capture the new-vehicle delivery moment.',8),
('birthday-celebration','Birthday Celebration','✳','Birthday and milestone celebrations.','Candid and cinematic coverage for birthdays and personal milestones.',9),
('events-more','Events & More','✦','Parties, launches and special events.','Visual coverage for parties, launches and other special occasions.',10)
on conflict (slug) do nothing;

insert into public.portfolio_categories (name,slug,sort_order) values
('Wedding & Pre-Wedding','wedding-pre-wedding',1),
('Photography','photography',2),
('Videography','videography',3),
('Cinematography','cinematography',4),
('Vehicle Booking Shoot','vehicle-booking-shoot',5),
('Vehicle Delivery Shoot','vehicle-delivery-shoot',6),
('Birthday Celebration','birthday-celebration',7),
('Events & More','events-more',8)
on conflict (slug) do nothing;

insert into public.site_settings(key,value) values
('tagline',to_jsonb('Capture the Moments. Relive the Memories.'::text)),
('phone',to_jsonb('+919625035957'::text)),
('whatsapp',to_jsonb('919625035957'::text)),
('instagram_url',to_jsonb('https://www.instagram.com/CAPTUREMOMENTSSTUDIO07/'::text)),
('email',to_jsonb('kailashchaudhary752@gmail.com'::text))
on conflict (key) do nothing;

-- Enable RLS on every public table.
alter table public.services enable row level security;
alter table public.packages enable row level security;
alter table public.portfolio_categories enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.site_settings enable row level security;

-- Explicit Data API grants (new Supabase projects may not expose public tables by default).
grant select on public.services, public.packages, public.portfolio_categories, public.portfolio_items, public.site_settings to anon, authenticated;
grant insert, update, delete on public.services, public.packages, public.portfolio_categories, public.portfolio_items, public.site_settings to authenticated;

-- Owner identity is checked against the verified JWT email claim.
-- Auth user must be created and email confirmed in Supabase Dashboard first.
-- No user_metadata value is used for authorization.
create policy "public reads active services" on public.services for select to anon, authenticated using (is_active or (select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner inserts services" on public.services for insert to authenticated with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner updates services" on public.services for update to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com') with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner deletes services" on public.services for delete to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');

create policy "public reads active packages" on public.packages for select to anon, authenticated using (is_active or (select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner inserts packages" on public.packages for insert to authenticated with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner updates packages" on public.packages for update to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com') with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner deletes packages" on public.packages for delete to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');

create policy "public reads active categories" on public.portfolio_categories for select to anon, authenticated using (is_active or (select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner inserts categories" on public.portfolio_categories for insert to authenticated with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner updates categories" on public.portfolio_categories for update to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com') with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner deletes categories" on public.portfolio_categories for delete to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');

create policy "public reads published portfolio" on public.portfolio_items for select to anon, authenticated using (is_published or (select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner inserts portfolio" on public.portfolio_items for insert to authenticated with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner updates portfolio" on public.portfolio_items for update to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com') with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner deletes portfolio" on public.portfolio_items for delete to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');

create policy "public reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "owner inserts settings" on public.site_settings for insert to authenticated with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner updates settings" on public.site_settings for update to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com') with check ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');
create policy "owner deletes settings" on public.site_settings for delete to authenticated using ((select auth.jwt()->>'email') = 'kailashchaudhary752@gmail.com');

-- Public media reads; uploads, replacement, and deletion are restricted to the owner.
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('studio-media','studio-media',true,12582912,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public=true,file_size_limit=12582912,allowed_mime_types=array['image/jpeg','image/png','image/webp'];

create policy "public reads studio media" on storage.objects for select to anon, authenticated using (bucket_id='studio-media');
create policy "owner uploads studio media" on storage.objects for insert to authenticated with check (bucket_id='studio-media' and (select auth.jwt()->>'email')='kailashchaudhary752@gmail.com');
create policy "owner updates studio media" on storage.objects for update to authenticated using (bucket_id='studio-media' and (select auth.jwt()->>'email')='kailashchaudhary752@gmail.com') with check (bucket_id='studio-media' and (select auth.jwt()->>'email')='kailashchaudhary752@gmail.com');
create policy "owner deletes studio media" on storage.objects for delete to authenticated using (bucket_id='studio-media' and (select auth.jwt()->>'email')='kailashchaudhary752@gmail.com');

-- Reminder: Supabase Dashboard > Authentication > URL Configuration:
-- Add your GitHub Pages URL to Site URL and Redirect URLs.
-- Set Email provider enabled. Use a strong password and keep MFA enabled where available.
