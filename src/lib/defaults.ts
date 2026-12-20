import type { Faq, ServiceCategory, SiteSettings } from "./types";

/**
 * Content shown when Supabase is not configured yet. It mirrors the starting
 * rows that supabase/schema.sql inserts, so the site looks the same before and
 * after the database is connected. Once connected, the database is the source
 * of truth and these values are no longer used.
 */
function prices(slug: ServiceCategory["slug"], rows: [string, number, boolean?][]) {
  return rows.map(([name, cents, openEnded], i) => ({
    id: `default-${slug}-${i}`,
    category_slug: slug,
    name,
    price_cents: cents,
    open_ended: openEnded ?? false,
    note: "",
    sort_order: i + 1,
  }));
}

export const DEFAULT_SERVICES: ServiceCategory[] = [
  {
    slug: "servers",
    title: "Minecraft Server Creation",
    summary: "New servers built from scratch, plus ranks, plugins, crates and tuning for existing ones.",
    description:
      "From a fresh server to a clean LuckPerms rank ladder and configured plugins, we set up and tune Minecraft servers so they are stable, organised and easy for you to run afterwards.",
    features: [
      "Full server creation",
      "LuckPerms configuration",
      "Rank and permission setup",
      "Plugin configuration",
      "Kits and crates",
      "Server optimization",
      "Custom server features",
    ],
    delivery_estimate:
      "Small configuration jobs usually take 1–3 days. Full server builds are estimated after review.",
    sort_order: 1,
    prices: prices("servers", [
      ["Rank setup", 1500],
      ["Plugin configuration", 2000],
      ["Kits and crates", 2000],
      ["Basic server setup", 5000],
    ]),
  },
  {
    slug: "skins",
    title: "Minecraft Skin Customization",
    summary: "Custom skins designed from your idea, or edits to a skin you already have.",
    description:
      "Skins for you, your team or your server: designed from a description or reference, or reworked from an existing skin. Delivered as standard skin files ready to upload.",
    features: [
      "Custom skins from your description",
      "Edits to an existing skin",
      "Classic or slim arm models",
      "Matching skins for teams and server staff",
      "Skins for server NPCs",
    ],
    delivery_estimate:
      "Single skins usually take 1–3 days. Sets of skins are estimated after review.",
    sort_order: 2,
    // No starting prices yet: add them in the admin dashboard.
    prices: [],
  },
];

const faq = (i: number, question: string, answer: string): Faq => ({
  id: `default-faq-${i}`,
  question,
  answer,
  published: true,
  sort_order: i,
});

export const DEFAULT_FAQS: Faq[] = [
  faq(1, "How is the final price decided?",
    "Listed prices are starting points. After you send a request we review the scope and reply with a fixed quote before any work starts. You only pay once you have agreed to that quote."),
  faq(2, "How do payments work?",
    "There is no payment on this website. Once a quote is agreed, payment details are arranged directly with you by email."),
  faq(3, "How many revisions are included?",
    "Skins include two rounds of revisions. Server work includes fixes for anything that does not match the agreed scope. Changes to the scope itself are quoted separately."),
  faq(4, "How long will my project take?",
    "Each service lists a typical turnaround, but a delivery date is only confirmed after the project has been reviewed. If something changes during the work, you will hear about it straight away."),
  faq(5, "What do you need from me to get started?",
    "A clear description of what you want, any reference images or links, your Minecraft version and server software (for example Paper), and the access needed for the job, such as a test server or panel login for server work."),
  faq(6, "Do I own the work when it is finished?",
    "Yes. Once the project is paid in full, the delivered skins, configs and files are yours to use on your server or account."),
];

export const DEFAULT_SETTINGS: SiteSettings = {
  business_email: null,
  discord_url: null,
  youtube_url: null,
  x_url: null,
  tiktok_url: null,
  instagram_url: null,
};
