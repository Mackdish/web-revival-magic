import { ExternalLink } from "lucide-react";
import { getScreenshotUrl, type Project } from "@/content/projects";

export function ProjectCard({ project }: { project: Project }) {
  const { type, name, description, href, platform } = project;
  return (
    <article className="service-panel flex min-w-0 flex-col overflow-hidden">
      <a href={href} target="_blank" rel="noreferrer" tabIndex={-1} aria-hidden="true" className="relative grid aspect-[16/10] place-items-center overflow-hidden border-b bg-hero px-6 text-center">
        {/* The name stays visible if the preview service is slow or unavailable. */}
        <span className="font-display text-2xl font-bold uppercase text-primary">{name}</span>
        <img src={getScreenshotUrl(href)} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top" />
      </a>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase text-primary">{type}</p>
        <h3 className="mt-3 font-display text-2xl font-bold">{name}</h3>
        <p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">{description}</p>
        <a href={href} target="_blank" rel="noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">
          Open {name}{platform ? " platform" : ""}<ExternalLink className="size-4" />
        </a>
      </div>
    </article>
  );
}
