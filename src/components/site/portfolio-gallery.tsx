"use client";

import { useState } from "react";
import { ProjectCard } from "./project-card";
import { cx } from "@/components/ui";
import { CATEGORY_LABELS, CATEGORY_SLUGS } from "@/lib/constants";
import type { CategorySlug, PortfolioProject } from "@/lib/types";

type Filter = "all" | CategorySlug;

export function PortfolioGallery({ projects }: { projects: PortfolioProject[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const visible = filter === "all" ? projects : projects.filter((p) => p.category === filter);
  const filters: { value: Filter; label: string; count: number }[] = [
    { value: "all", label: "All", count: projects.length },
    ...CATEGORY_SLUGS.map((slug) => ({
      value: slug as Filter,
      label: CATEGORY_LABELS[slug],
      count: projects.filter((p) => p.category === slug).length,
    })),
  ];

  return (
    <div>
      <div role="group" aria-label="Filter projects by category" className="mb-10 flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f.value}
            type="button"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
            className={cx(
              "h-9 rounded-block border px-3.5 text-sm transition-colors",
              filter === f.value
                ? "border-accent bg-accent/15 text-fg"
                : "border-line-strong text-muted hover:border-faint hover:text-fg",
            )}
          >
            {f.label} <span className="ml-1 text-faint">{f.count}</span>
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="grid gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      ) : (
        <p className="rounded-block border border-dashed border-line-strong px-6 py-10 text-center text-muted">
          No {filter === "all" ? "" : `${CATEGORY_LABELS[filter as CategorySlug]} `}projects have been published yet.
        </p>
      )}
    </div>
  );
}
