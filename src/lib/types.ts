export type CategorySlug = "minecraft" | "roblox" | "graphics";

export type RequestStatus =
  | "new"
  | "reviewing"
  | "accepted"
  | "in_progress"
  | "completed"
  | "declined";

export type ProjectType = "client" | "personal" | "concept";

export interface PriceItem {
  id: string;
  category_slug: CategorySlug;
  name: string;
  price_cents: number;
  open_ended: boolean;
  note: string;
  sort_order: number;
}

export interface ServiceCategory {
  slug: CategorySlug;
  title: string;
  summary: string;
  description: string;
  features: string[];
  delivery_estimate: string;
  sort_order: number;
  prices: PriceItem[];
}

export interface PortfolioProject {
  id: string;
  title: string;
  description: string;
  category: CategorySlug;
  technologies: string[];
  image_url: string | null;
  image_is_placeholder: boolean;
  project_type: ProjectType;
  featured: boolean;
  published: boolean;
  sort_order: number;
  created_at: string;
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
  published: boolean;
  sort_order: number;
}

export interface SiteSettings {
  business_email: string | null;
  discord_url: string | null;
  youtube_url: string | null;
  x_url: string | null;
  tiktok_url: string | null;
  instagram_url: string | null;
}

export interface ProjectRequest {
  id: string;
  created_at: string;
  updated_at: string;
  customer_name: string;
  email: string;
  category: CategorySlug | "not_sure";
  description: string;
  budget_range: string;
  desired_date: string | null;
  reference_links: string | null;
  status: RequestStatus;
  admin_notes: string | null;
}

export interface ContactMessage {
  id: string;
  created_at: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
}

/** Result shape shared by every form action. */
export type FormState =
  | { status: "idle" }
  | { status: "error"; message: string; fieldErrors?: Record<string, string>; values?: Record<string, string> }
  | { status: "success"; message?: string; reference?: string };
