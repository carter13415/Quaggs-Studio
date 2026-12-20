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
    slug: "minecraft",
    title: "Minecraft Server Development",
    summary: "Permissions, plugins, crates and full server setups for Java servers.",
    description:
      "From a clean LuckPerms rank ladder to a fully configured network, we set up and tune servers so they are stable, organised and easy for you to run afterwards.",
    features: [
      "LuckPerms configuration",
      "Rank and permission setup",
      "Plugin configuration",
      "Kits and crates",
      "Server setup",
      "Server optimization",
      "Custom server features",
    ],
    delivery_estimate:
      "Small configuration jobs usually take 1–3 days. Full server setups are estimated after review.",
    sort_order: 1,
    prices: prices("minecraft", [
      ["Rank setup", 1500],
      ["Plugin configuration", 2000],
      ["Kits and crates", 2000],
      ["Basic server setup", 5000],
    ]),
  },
  {
    slug: "roblox",
    title: "Roblox Studio Development",
    summary: "Luau scripting, GUIs, inventories, shops and game mechanics.",
    description:
      "Clean, readable Luau for the systems your game needs: interfaces players understand, inventories and shops that hold up, and mechanics built to be extended.",
    features: [
      "Custom GUIs",
      "Inventory systems",
      "Shop systems",
      "Game mechanics",
      "Lua scripting",
      "Bug fixing",
      "UI improvements",
    ],
    delivery_estimate:
      "GUIs and fixes usually take 1–4 days. Systems and larger projects are estimated after review.",
    sort_order: 2,
    prices: prices("roblox", [
      ["Basic GUI", 1500],
      ["Inventory or shop system", 3500],
      ["Custom mechanic", 3000],
      ["Larger projects", 7500, true],
    ]),
  },
  {
    slug: "graphics",
    title: "Gaming Graphics & Branding",
    summary: "Logos, banners, thumbnails and branding for servers and channels.",
    description:
      "Visual identity that fits your server or channel: a logo that reads at small sizes, banners for Discord and store pages, and thumbnails built to be clicked.",
    features: [
      "Discord logos",
      "Server banners",
      "YouTube thumbnails",
      "Gaming branding",
      "Profile pictures",
    ],
    delivery_estimate:
      "Single graphics usually take 1–3 days. Branding bundles are estimated after review.",
    sort_order: 3,
    prices: prices("graphics", [
      ["Logo", 1000],
      ["Banner", 1500],
      ["Thumbnail", 1000],
      ["Branding bundle", 3000],
    ]),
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
    "Graphics include two rounds of revisions. Development work includes fixes for anything that does not match the agreed scope. Changes to the scope itself are quoted separately."),
  faq(4, "How long will my project take?",
    "Each service lists a typical turnaround, but a delivery date is only confirmed after the project has been reviewed. If something changes during the work, you will hear about it straight away."),
  faq(5, "What do you need from me to get started?",
    "A clear description of what you want, any reference images or links, your server or game version, and the access needed for the job (for example a test server or a Studio collaborator invite)."),
  faq(6, "Do I own the work when it is finished?",
    "Yes. Once the project is paid in full, you can use the delivered files and scripts for your server, game or channel."),
];

export const DEFAULT_SETTINGS: SiteSettings = {
  business_email: null,
  discord_url: null,
  youtube_url: null,
  x_url: null,
  tiktok_url: null,
  instagram_url: null,
};
