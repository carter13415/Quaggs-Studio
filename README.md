# Quaggy Studios

Website for Quaggy Studios, a freelance gaming development studio offering Minecraft server development, Roblox Studio development and gaming graphics.

Built with Next.js 16 (App Router, Cache Components), TypeScript, Tailwind CSS 4, Lucide icons and Supabase.

## What's included

**Public site:** Home, Services, Portfolio, Pricing, About, Contact, project request form (`/order`), custom 404 page, SEO metadata, Open Graph image, `sitemap.xml` and `robots.txt`.

**Project request system:** validated form (name, email, service, description, budget range, optional date, optional links), saved to Supabase, confirmation screen with a reference number like `QS-1A2B3C4D`. No payments are taken on the site.

**Admin dashboard (`/admin`):**

- Overview with statistics counted from stored requests, messages and projects
- Project requests: list, filter by status, view details, change status (New, Reviewing, Accepted, In Progress, Completed, Declined), private notes, delete
- Contact messages: read/unread, delete
- Services and prices: edit descriptions, feature lists, turnaround text and every starting price
- Portfolio: add, edit and remove projects. Each project is labelled **Client project**, **Studio project** or **Concept / demo**, and projects without a real image are marked **Placeholder image**
- FAQs: add, edit, reorder, hide, delete
- Settings: business email and social links (Discord, YouTube, X, TikTok, Instagram). Only links you fill in appear on the site

No portfolio projects, testimonials, statistics or contact details are invented. The portfolio stays empty (with a clear empty state) until you add real work.

## Run it locally (Windows Command Prompt)

Requires Node.js 20.9 or newer.

```
cd quaggy-studios
npm install
copy .env.example .env.local
npm run dev
```

Open http://localhost:3000.

Without Supabase settings the whole public site still works and shows the starting prices and FAQs from the brief. The request and contact forms show a "not connected yet" message, and `/admin` cannot sign in until Supabase is set up.

Production build:

```
npm run build
npm start
```

`NEXT_PUBLIC_` values are built into the site, so run `npm run build` again (or restart `npm run dev`) after changing `.env.local`.

## Connect Supabase

1. Create a project at https://supabase.com.
2. In the dashboard open **SQL Editor**, paste the whole of `supabase/schema.sql` and click **Run**. This creates the tables, the access rules (row level security) and the starting prices and FAQs. Running it again is safe.
3. Open **Project Settings > API** (or the **Connect** button) and copy the **Project URL** and the **publishable key** (or the legacy **anon public** key) into `.env.local`:

   ```
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```

   Do not use the `service_role` or secret key. The site never needs it.

4. Create your admin account: **Authentication > Users > Add user > Create new user**, enter your email and a strong password, and tick **Auto Confirm User**.
5. Make that account an admin. In the **SQL Editor** run (with your email):

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

6. Recommended: **Authentication > Sign In / Providers**, turn off **Allow new users to sign up**. Strangers who sign up could not access anything anyway, since only accounts in `public.admins` pass the access rules, but there is no reason to allow it.
7. Restart `npm run dev` and sign in at http://localhost:3000/admin.

## How security works

- The browser and server only ever use the public publishable key. There is no secret key in the code or environment.
- All access control lives in the database (`supabase/schema.sql`):
  - Anyone can read services, prices, published portfolio projects, published FAQs and settings.
  - Anyone can insert a project request or contact message, but only with status `new` / unread and no admin notes. Visitors cannot read anything that was submitted, including their own request.
  - Only users listed in `public.admins` can read requests and messages or change any content. `is_admin()` checks this.
- Admin pages and every admin action check the signed-in user and admin status on the server. `src/proxy.ts` additionally sends signed-out visitors from `/admin` to the login page and keeps the session cookie fresh.
- Forms are validated in the browser and again on the server with the same zod schemas (`src/lib/validation.ts`), and the database has its own length and format checks. A hidden honeypot field drops simple bot submissions.

## Project structure

```
supabase/schema.sql          Tables, access rules and starting content
src/proxy.ts                 Session refresh and /admin redirect
src/app/(site)/              Public pages (home, services, portfolio, pricing, about, contact, order)
src/app/admin/login/         Admin sign-in
src/app/admin/(dashboard)/   Admin pages
src/app/admin/actions.ts     Admin server actions (sign in/out, all edits)
src/app/actions.ts           Public form actions (project request, contact)
src/components/site/         Public UI (header, footer, hero scene, price list, FAQ, portfolio)
src/components/admin/        Admin UI and forms
src/components/forms/        Shared accessible form fields and public forms
src/lib/data/public.ts       Cached public data reads (refreshed when the admin saves)
src/lib/data/admin.ts        Admin session check
src/lib/defaults.ts          Content shown before Supabase is connected
src/lib/validation.ts        Form validation rules
```

## Changing content

- Prices, services, portfolio, FAQs, email and social links: use the admin dashboard. Changes show up on the public site right after saving.
- Portfolio images: paste a full `https://` image link (for example from a public Supabase Storage bucket). Tick **This image is a placeholder** for anything that is not a real screenshot of the finished work.
- Policies (revisions, delivery estimates, payments): `src/components/site/policies.tsx`.
- About page text: `src/app/(site)/about/page.tsx`.

## Deploying

Any host that runs Next.js works (for example Vercel). Set the same three environment variables in the host's settings, with `NEXT_PUBLIC_SITE_URL` set to your real domain, for example `https://quaggystudios.com`.
