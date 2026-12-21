-- Quaggy Studios database schema for Supabase (PostgreSQL).
-- Run this once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- It is safe to run again: tables use IF NOT EXISTS and policies are recreated.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Admins: a user is an admin only if their auth user id is listed here.
-- Rows are added by hand in the SQL editor (see README), never from the site.
-- ---------------------------------------------------------------------------
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.admins where user_id = (select auth.uid())
  );
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Services and prices
-- ---------------------------------------------------------------------------
create table if not exists public.service_categories (
  slug text primary key check (slug in ('servers', 'skins')),
  title text not null check (char_length(title) between 1 and 80),
  summary text not null default '' check (char_length(summary) <= 300),
  description text not null default '' check (char_length(description) <= 2000),
  features text[] not null default '{}',
  delivery_estimate text not null default '' check (char_length(delivery_estimate) <= 200),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists public.price_items (
  id uuid primary key default gen_random_uuid(),
  category_slug text not null references public.service_categories (slug) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  price_cents integer not null check (price_cents between 0 and 10000000),
  open_ended boolean not null default false,
  note text not null default '' check (char_length(note) <= 200),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);
create index if not exists price_items_category_idx on public.price_items (category_slug, sort_order);

-- ---------------------------------------------------------------------------
-- Portfolio
-- project_type tells visitors what a project actually is:
--   client   = paid work for a real customer
--   personal = built by the studio for itself
--   concept  = demo / concept piece, not delivered to anyone
-- ---------------------------------------------------------------------------
create table if not exists public.portfolio_projects (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 120),
  description text not null default '' check (char_length(description) <= 2000),
  category text not null check (category in ('servers', 'skins')),
  technologies text[] not null default '{}',
  image_url text check (image_url is null or image_url ~ '^https://'),
  image_is_placeholder boolean not null default false,
  project_type text not null default 'personal' check (project_type in ('client', 'personal', 'concept')),
  featured boolean not null default false,
  published boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists portfolio_projects_order_idx on public.portfolio_projects (sort_order, created_at desc);

-- ---------------------------------------------------------------------------
-- FAQs
-- ---------------------------------------------------------------------------
create table if not exists public.faqs (
  id uuid primary key default gen_random_uuid(),
  question text not null check (char_length(question) between 1 and 300),
  answer text not null check (char_length(answer) between 1 and 3000),
  published boolean not null default true,
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Site settings (single row, id = 1)
-- ---------------------------------------------------------------------------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  business_email text check (business_email is null or business_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  discord_url text check (discord_url is null or discord_url ~ '^https://'),
  youtube_url text check (youtube_url is null or youtube_url ~ '^https://'),
  x_url text check (x_url is null or x_url ~ '^https://'),
  tiktok_url text check (tiktok_url is null or tiktok_url ~ '^https://'),
  instagram_url text check (instagram_url is null or instagram_url ~ '^https://'),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Project requests (order form) and contact messages
-- ---------------------------------------------------------------------------
create table if not exists public.project_requests (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  category text not null check (category in ('servers', 'skins', 'not_sure')),
  description text not null check (char_length(description) between 20 and 5000),
  budget_range text not null check (budget_range in ('under_25', '25_50', '50_100', '100_250', '250_plus', 'not_sure')),
  desired_date date,
  reference_links text check (reference_links is null or char_length(reference_links) <= 2000),
  status text not null default 'new' check (status in ('new', 'reviewing', 'accepted', 'in_progress', 'completed', 'declined')),
  admin_notes text check (admin_notes is null or char_length(admin_notes) <= 5000)
);
create index if not exists project_requests_created_idx on public.project_requests (created_at desc);
create index if not exists project_requests_status_idx on public.project_requests (status);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  message text not null check (char_length(message) between 10 and 5000),
  is_read boolean not null default false
);
create index if not exists contact_messages_created_idx on public.contact_messages (created_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

do $$
declare t text;
begin
  foreach t in array array['service_categories', 'price_items', 'portfolio_projects', 'faqs', 'site_settings', 'project_requests']
  loop
    execute format('drop trigger if exists touch_updated_at on public.%I', t);
    execute format('create trigger touch_updated_at before update on public.%I for each row execute function public.touch_updated_at()', t);
  end loop;
end;
$$;

-- ---------------------------------------------------------------------------
-- Table permissions for the API roles. Supabase usually grants these by
-- default, but new projects can turn that off ("Grant API access to new tables
-- automatically"), so they are granted explicitly. Row level security below
-- still decides which rows each role can actually read or change.
-- ---------------------------------------------------------------------------
grant usage on schema public to anon, authenticated;
grant select on public.service_categories, public.price_items, public.portfolio_projects,
  public.faqs, public.site_settings to anon, authenticated;
grant insert on public.project_requests, public.contact_messages to anon, authenticated;
grant select, insert, update, delete on public.service_categories, public.price_items,
  public.portfolio_projects, public.faqs, public.site_settings, public.project_requests,
  public.contact_messages to authenticated;
grant select on public.admins to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.service_categories enable row level security;
alter table public.price_items enable row level security;
alter table public.portfolio_projects enable row level security;
alter table public.faqs enable row level security;
alter table public.site_settings enable row level security;
alter table public.project_requests enable row level security;
alter table public.contact_messages enable row level security;

-- admins: a signed-in user may only see whether they themselves are an admin.
drop policy if exists "admins read own row" on public.admins;
create policy "admins read own row" on public.admins
  for select to authenticated using (user_id = (select auth.uid()));

-- Public content: anyone can read; only admins can write.
drop policy if exists "public read" on public.service_categories;
create policy "public read" on public.service_categories for select to anon, authenticated using (true);
drop policy if exists "admin write" on public.service_categories;
create policy "admin write" on public.service_categories for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public read" on public.price_items;
create policy "public read" on public.price_items for select to anon, authenticated using (true);
drop policy if exists "admin write" on public.price_items;
create policy "admin write" on public.price_items for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public read" on public.portfolio_projects;
create policy "public read" on public.portfolio_projects for select to anon, authenticated
  using (published or (select public.is_admin()));
drop policy if exists "admin write" on public.portfolio_projects;
create policy "admin write" on public.portfolio_projects for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public read" on public.faqs;
create policy "public read" on public.faqs for select to anon, authenticated
  using (published or (select public.is_admin()));
drop policy if exists "admin write" on public.faqs;
create policy "admin write" on public.faqs for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

drop policy if exists "public read" on public.site_settings;
create policy "public read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "admin write" on public.site_settings;
create policy "admin write" on public.site_settings for all to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- Project requests: anyone may submit a new request; nobody but admins can read or change them.
drop policy if exists "anyone can submit" on public.project_requests;
create policy "anyone can submit" on public.project_requests for insert to anon, authenticated
  with check (status = 'new' and admin_notes is null);
drop policy if exists "admin read" on public.project_requests;
create policy "admin read" on public.project_requests for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin update" on public.project_requests;
create policy "admin update" on public.project_requests for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete" on public.project_requests;
create policy "admin delete" on public.project_requests for delete to authenticated using ((select public.is_admin()));

drop policy if exists "anyone can submit" on public.contact_messages;
create policy "anyone can submit" on public.contact_messages for insert to anon, authenticated
  with check (is_read = false);
drop policy if exists "admin read" on public.contact_messages;
create policy "admin read" on public.contact_messages for select to authenticated using ((select public.is_admin()));
drop policy if exists "admin update" on public.contact_messages;
create policy "admin update" on public.contact_messages for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));
drop policy if exists "admin delete" on public.contact_messages;
create policy "admin delete" on public.contact_messages for delete to authenticated using ((select public.is_admin()));

-- ---------------------------------------------------------------------------
-- Starting content (from the business brief). Existing rows are left alone.
-- No portfolio projects are seeded: add real work from the admin dashboard.
-- ---------------------------------------------------------------------------
insert into public.service_categories (slug, title, summary, description, features, delivery_estimate, sort_order) values
  ('servers', 'Minecraft Server Creation',
   'New servers built from scratch, plus ranks, plugins, crates and tuning for existing ones.',
   'From a fresh server to a clean LuckPerms rank ladder and configured plugins, we set up and tune Minecraft servers so they are stable, organised and easy for you to run afterwards.',
   array['Full server creation', 'LuckPerms configuration', 'Rank and permission setup', 'Plugin configuration', 'Kits and crates', 'Server optimization', 'Custom server features'],
   'Small configuration jobs usually take 1–3 days. Full server builds are estimated after review.', 1),
  ('skins', 'Minecraft Skin Customization',
   'Custom skins designed from your idea, or edits to a skin you already have.',
   'Skins for you, your team or your server: designed from a description or reference, or reworked from an existing skin. Delivered as standard skin files ready to upload.',
   array['Custom skins from your description', 'Edits to an existing skin', 'Classic or slim arm models', 'Matching skins for teams and server staff', 'Skins for server NPCs'],
   'Single skins usually take 1–3 days. Sets of skins are estimated after review.', 2)
on conflict (slug) do nothing;

-- Skin prices are not seeded: add them from the admin dashboard.
insert into public.price_items (category_slug, name, price_cents, open_ended, sort_order)
select v.category_slug, v.name, v.price_cents, v.open_ended, v.sort_order
from (values
  ('servers', 'Rank setup', 1500, false, 1),
  ('servers', 'Plugin configuration', 2000, false, 2),
  ('servers', 'Kits and crates', 2000, false, 3),
  ('servers', 'Basic server setup', 5000, false, 4)
) as v (category_slug, name, price_cents, open_ended, sort_order)
where not exists (select 1 from public.price_items);

insert into public.faqs (question, answer, sort_order)
select v.question, v.answer, v.sort_order
from (values
  ('How is the final price decided?',
   'Listed prices are starting points. After you send a request we review the scope and reply with a fixed quote before any work starts. You only pay once you have agreed to that quote.', 1),
  ('How do payments work?',
   'There is no payment on this website. Once a quote is agreed, payment details are arranged directly with you by email.', 2),
  ('How many revisions are included?',
   'Skins include two rounds of revisions. Server work includes fixes for anything that does not match the agreed scope. Changes to the scope itself are quoted separately.', 3),
  ('How long will my project take?',
   'Each service lists a typical turnaround, but a delivery date is only confirmed after the project has been reviewed. If something changes during the work, you will hear about it straight away.', 4),
  ('What do you need from me to get started?',
   'A clear description of what you want, any reference images or links, your Minecraft version and server software (for example Paper), and the access needed for the job, such as a test server or panel login for server work.', 5),
  ('Do I own the work when it is finished?',
   'Yes. Once the project is paid in full, the delivered skins, configs and files are yours to use on your server or account.', 6)
) as v (question, answer, sort_order)
where not exists (select 1 from public.faqs);

insert into public.site_settings (id) values (1) on conflict (id) do nothing;
