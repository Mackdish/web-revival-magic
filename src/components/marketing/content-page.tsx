import { Link } from "@tanstack/react-router";
import { ArrowRight, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { pickProjects } from "@/content/projects";
import { CTA, Container, FeatureList, PageHero, SectionHeading } from "./layout";
import { ProjectCard } from "./project-card";

type Group = { title: string; description: string; items: string[]; icon: LucideIcon };
type CapabilityPageProps = {
  eyebrow: string;
  title: string;
  description: string;
  sectionTitle: string;
  sectionDescription: string;
  groups: Group[];
  /** Names from content/projects that show this service in use. */
  work?: string[];
  priceNote: string;
  closingTitle: string;
  closingDescription?: string;
  ctaLabel?: string;
  ctaTo?: string;
};

export function CapabilityPage({ eyebrow, title, description, sectionTitle, sectionDescription, groups, work = [], priceNote, closingTitle, closingDescription, ctaLabel = "Get a free digital audit", ctaTo = "/digital-audit" }: CapabilityPageProps) {
  const examples = pickProjects(...work);
  return <>
    <PageHero eyebrow={eyebrow} title={title} description={description} icon={groups[0]?.icon} />
    <section className="py-20 sm:py-28"><Container>
      <SectionHeading eyebrow="What you can get" title={sectionTitle} description={sectionDescription} />
      <div className="mt-14 grid border-l border-t md:grid-cols-2">{groups.map(({ title: groupTitle, description: groupDescription, items, icon: Icon }) => <article key={groupTitle} className="border-b border-r p-7 sm:p-9">
        <Icon className="size-6 text-primary" />
        <h3 className="mt-8 font-display text-2xl font-bold uppercase">{groupTitle}</h3>
        <p className="mt-3 min-h-12 text-sm leading-6 text-muted-foreground">{groupDescription}</p>
        <div className="mt-7"><FeatureList items={items} /></div>
      </article>)}</div>
      <div className="mt-12 flex flex-col gap-6 border border-primary/40 bg-card p-7 sm:p-8 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-2xl"><p className="text-xs font-bold uppercase text-primary">Price</p><p className="mt-3 leading-7">{priceNote}</p></div>
        <div className="flex flex-wrap gap-3"><Button asChild size="lg"><Link to={ctaTo}>{ctaLabel}<ArrowRight /></Link></Button><Button asChild size="lg" variant="outline"><Link to="/pricing">See pricing</Link></Button></div>
      </div>
    </Container></section>
    {examples.length > 0 && <section className="border-t bg-muted/40 py-20 sm:py-24"><Container>
      <SectionHeading eyebrow="Our work" title="See it in use." />
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{examples.map((project) => <ProjectCard key={project.name} project={project} />)}</div>
    </Container></section>}
    <CTA title={closingTitle} {...(closingDescription ? { description: closingDescription } : {})} primary={ctaLabel} to={ctaTo} {...(ctaTo === "/contact" ? { secondary: "See our work", secondaryTo: "/case-studies" } : {})} />
  </>;
}
