import "server-only";
import { unstable_cache } from "next/cache";
import { createPublicClient } from "@/lib/supabase/public";
import { DEFAULT_FAQS, DEFAULT_SERVICES, DEFAULT_SETTINGS } from "@/lib/defaults";
import type { Faq, PortfolioProject, PriceItem, ServiceCategory, SiteSettings } from "@/lib/types";

/** Cache tags. Admin actions expire these after every change. */
export const TAGS = {
  services: "services",
  portfolio: "portfolio",
  faqs: "faqs",
  settings: "settings",
} as const;

async function loadServices(): Promise<ServiceCategory[]> {

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SERVICES;

  const [categories, prices] = await Promise.all([
    supabase.from("service_categories").select("*").order("sort_order"),
    supabase.from("price_items").select("*").order("sort_order"),
  ]);
  if (categories.error) throw new Error(`Could not load services: ${categories.error.message}`);
  if (prices.error) throw new Error(`Could not load prices: ${prices.error.message}`);

  const items = (prices.data ?? []) as PriceItem[];
  return (categories.data ?? []).map((c) => ({
    ...(c as Omit<ServiceCategory, "prices">),
    features: c.features ?? [],
    prices: items.filter((p) => p.category_slug === c.slug),
  }));
}

async function loadPortfolio(): Promise<PortfolioProject[]> {

  const supabase = createPublicClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load portfolio: ${error.message}`);
  return (data ?? []) as PortfolioProject[];
}

async function loadFaqs(): Promise<Faq[]> {

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_FAQS;

  const { data, error } = await supabase
    .from("faqs")
    .select("*")
    .eq("published", true)
    .order("sort_order");
  if (error) throw new Error(`Could not load FAQs: ${error.message}`);
  return (data ?? []) as Faq[];
}

async function loadSettings(): Promise<SiteSettings> {

  const supabase = createPublicClient();
  if (!supabase) return DEFAULT_SETTINGS;

  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Could not load site settings: ${error.message}`);
  return { ...DEFAULT_SETTINGS, ...(data ?? {}) };
}

// Cached for an hour and refreshed immediately when the admin saves (see updateTag in admin/actions.ts).
const HOUR = 60 * 60;
export const getServices = unstable_cache(loadServices, ["getServices"], { tags: [TAGS.services], revalidate: HOUR });
export const getPortfolio = unstable_cache(loadPortfolio, ["getPortfolio"], { tags: [TAGS.portfolio], revalidate: HOUR });
export const getFaqs = unstable_cache(loadFaqs, ["getFaqs"], { tags: [TAGS.faqs], revalidate: HOUR });
export const getSettings = unstable_cache(loadSettings, ["getSettings"], { tags: [TAGS.settings], revalidate: HOUR });
