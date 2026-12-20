import type { CategorySlug, ProjectType, RequestStatus } from "./types";

export const SITE_NAME = "Quaggy Studios";
export const SITE_TAGLINE = "Building Better Gaming Experiences.";
export const SITE_DESCRIPTION =
  "Custom Minecraft development, Roblox scripting and gaming design services to bring your ideas to life.";

export const CATEGORY_SLUGS: CategorySlug[] = ["minecraft", "roblox", "graphics"];

export const CATEGORY_LABELS: Record<CategorySlug, string> = {
  minecraft: "Minecraft",
  roblox: "Roblox",
  graphics: "Graphics",
};

export const REQUEST_CATEGORY_OPTIONS: { value: CategorySlug | "not_sure"; label: string }[] = [
  { value: "minecraft", label: "Minecraft server development" },
  { value: "roblox", label: "Roblox Studio development" },
  { value: "graphics", label: "Gaming graphics and branding" },
  { value: "not_sure", label: "Not sure yet" },
];

export const BUDGET_OPTIONS = [
  { value: "under_25", label: "Under $25" },
  { value: "25_50", label: "$25 to $50" },
  { value: "50_100", label: "$50 to $100" },
  { value: "100_250", label: "$100 to $250" },
  { value: "250_plus", label: "$250 or more" },
  { value: "not_sure", label: "Not sure yet" },
] as const;

export const BUDGET_LABELS: Record<string, string> = Object.fromEntries(
  BUDGET_OPTIONS.map((o) => [o.value, o.label]),
);

export const REQUEST_STATUSES: RequestStatus[] = [
  "new",
  "reviewing",
  "accepted",
  "in_progress",
  "completed",
  "declined",
];

export const STATUS_LABELS: Record<RequestStatus, string> = {
  new: "New",
  reviewing: "Reviewing",
  accepted: "Accepted",
  in_progress: "In progress",
  completed: "Completed",
  declined: "Declined",
};

export const PROJECT_TYPE_LABELS: Record<ProjectType, string> = {
  client: "Client project",
  personal: "Studio project",
  concept: "Concept / demo",
};

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/services", label: "Services" },
  { href: "/portfolio", label: "Portfolio" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;
