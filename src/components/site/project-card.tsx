import { Badge } from "@/components/ui";
import { CATEGORY_LABELS, PROJECT_TYPE_LABELS } from "@/lib/constants";
import type { PortfolioProject } from "@/lib/types";

export function ProjectImage({ project }: { project: PortfolioProject }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden rounded-block border border-line bg-panel-2">
      {project.image_url ? (
        // Admin-provided external URLs; a plain img avoids needing to allow every host in next.config.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={project.image_url} alt={`${project.title} preview`} loading="lazy" className="size-full object-cover" />
      ) : (
        <div className="flex size-full items-center justify-center bg-[linear-gradient(135deg,#1d1a25,#16141c)]">
          <span className="font-display text-sm text-faint">No image yet</span>
        </div>
      )}
      {project.image_is_placeholder || !project.image_url ? (
        <span className="absolute left-3 top-3 rounded-block bg-ink/85 px-2 py-1 text-xs font-medium text-warn">
          Placeholder image
        </span>
      ) : null}
    </div>
  );
}

export function ProjectCard({ project }: { project: PortfolioProject }) {
  return (
    <article className="flex flex-col gap-4">
      <ProjectImage project={project} />
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="accent">{CATEGORY_LABELS[project.category]}</Badge>
          <Badge tone={project.project_type === "client" ? "neutral" : "warn"}>{PROJECT_TYPE_LABELS[project.project_type]}</Badge>
        </div>
        <h3 className="mt-3 text-xl font-semibold">{project.title}</h3>
        {project.description ? <p className="mt-2 text-sm text-muted">{project.description}</p> : null}
        {project.technologies.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-xs text-faint" aria-label="Technologies used">
            {project.technologies.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        ) : null}
      </div>
    </article>
  );
}
