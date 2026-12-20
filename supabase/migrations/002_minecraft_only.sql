-- Migration: switch an existing Quaggy Studios database to Minecraft-only services.
--
-- Only needed if you already ran the OLD supabase/schema.sql (with Roblox and graphics).
-- New projects just run supabase/schema.sql and skip this file.
--
-- What it does:
--   * replaces the categories minecraft / roblox / graphics with servers / skins
--   * moves Minecraft prices, portfolio projects and requests to "servers"
--   * deletes the Roblox and graphics services and their prices
--   * updates the three seeded FAQ answers that mentioned other services,
--     but only where you have not edited them
--
-- Safety: if any project request or portfolio project still uses "roblox" or
-- "graphics", the migration stops and changes nothing, so no customer data is
-- deleted. Re-categorise or delete those rows first in the admin dashboard.
--
-- Run it once in Supabase: SQL Editor -> New query -> paste -> Run.

begin;

do $$
declare
  legacy_requests int;
  legacy_projects int;
begin
  select count(*) into legacy_requests from public.project_requests where category in ('roblox', 'graphics');
  select count(*) into legacy_projects from public.portfolio_projects where category in ('roblox', 'graphics');
  if legacy_requests > 0 or legacy_projects > 0 then
    raise exception 'Migration stopped: % project request(s) and % portfolio project(s) still use Roblox or graphics. Nothing was changed.',
      legacy_requests, legacy_projects;
  end if;
end;
$$;

-- Loosen the old category checks while rows are moved.
alter table public.service_categories drop constraint if exists service_categories_slug_check;
alter table public.portfolio_projects drop constraint if exists portfolio_projects_category_check;
alter table public.project_requests drop constraint if exists project_requests_category_check;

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

-- Keep existing Minecraft prices (including any you edited) under the new category.
update public.price_items set category_slug = 'servers' where category_slug = 'minecraft';
update public.portfolio_projects set category = 'servers' where category = 'minecraft';
update public.project_requests set category = 'servers' where category = 'minecraft';

-- Remove the old categories. Deleting roblox and graphics also deletes their prices.
delete from public.service_categories where slug in ('minecraft', 'roblox', 'graphics');

alter table public.service_categories
  add constraint service_categories_slug_check check (slug in ('servers', 'skins'));
alter table public.portfolio_projects
  add constraint portfolio_projects_category_check check (category in ('servers', 'skins'));
alter table public.project_requests
  add constraint project_requests_category_check check (category in ('servers', 'skins', 'not_sure'));

-- Update seeded FAQ answers only if they still have the original wording.
update public.faqs set answer = 'Skins include two rounds of revisions. Server work includes fixes for anything that does not match the agreed scope. Changes to the scope itself are quoted separately.'
where answer = 'Graphics include two rounds of revisions. Development work includes fixes for anything that does not match the agreed scope. Changes to the scope itself are quoted separately.';

update public.faqs set answer = 'A clear description of what you want, any reference images or links, your Minecraft version and server software (for example Paper), and the access needed for the job, such as a test server or panel login for server work.'
where answer = 'A clear description of what you want, any reference images or links, your server or game version, and the access needed for the job (for example a test server or a Studio collaborator invite).';

update public.faqs set answer = 'Yes. Once the project is paid in full, the delivered skins, configs and files are yours to use on your server or account.'
where answer = 'Yes. Once the project is paid in full, you can use the delivered files and scripts for your server, game or channel.';

commit;
