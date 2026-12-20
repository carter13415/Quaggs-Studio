import { Server, Shirt } from "lucide-react";
import type { CategorySlug } from "@/lib/types";

const ICONS = { servers: Server, skins: Shirt } as const;

export function CategoryIcon({ slug, className = "size-5" }: { slug: CategorySlug; className?: string }) {
  const Icon = ICONS[slug];
  return <Icon className={className} aria-hidden="true" />;
}
