import type { SiteSettings } from "@/lib/types";

/** Only accounts the admin has actually filled in are returned. */
export function socialLinks(settings: SiteSettings): { label: string; href: string }[] {
  const all: [string, string | null][] = [
    ["Discord", settings.discord_url],
    ["YouTube", settings.youtube_url],
    ["X", settings.x_url],
    ["TikTok", settings.tiktok_url],
    ["Instagram", settings.instagram_url],
  ];
  return all.filter((e): e is [string, string] => Boolean(e[1])).map(([label, href]) => ({ label, href }));
}
