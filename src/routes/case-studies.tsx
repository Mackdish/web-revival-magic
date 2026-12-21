import { pageSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CTA, Container, PageHero, SectionHeading } from "@/components/marketing/layout";
import { ProjectCard } from "@/components/marketing/project-card";
import { getScreenshotUrl, projects } from "@/content/projects";

export const Route = createFileRoute("/case-studies")({
  head: () => ({ meta: [
    { title: "Websites & Software We Have Built | Mackdish Solutions" },
    { name: "description", content: "Live websites, online shops and business platforms built by Mackdish for Kenyan shops, schools, property teams and organisations. Open each one." },
    { property: "og:title", content: "Websites & Software We Have Built | Mackdish Solutions" },
    { property: "og:description", content: "Explore websites and digital platforms built by Mackdish Solutions." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:url", content: "https://mackdish.store/case-studies" },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/case-studies" }], scripts: pageSchema("/case-studies", "Websites & Software We Have Built | Mackdish Solutions", "Live websites, online shops and business platforms built by Mackdish for Kenyan shops, schools, property teams and organisations. Open each one.", "CollectionPage") }),
  component: Page,
});

function Page() {
  return <>
    <PageHero eyebrow="Selected work" title="Work you can open and use." description="Online shops, school and company websites, and platforms people log in to. Every project below links to the real thing." />
    <section className="py-20 sm:py-28"><Container>
      <article className="overflow-hidden border bg-ink text-ink-foreground">
        <div className="grid lg:grid-cols-[1.1fr_.9fr]">
          <div className="p-8 sm:p-12">
            <p className="text-xs font-bold uppercase tracking-wider text-brand-light">Product / Advertising technology</p>
            <h2 className="mt-4 font-display text-4xl font-semibold sm:text-5xl">TradeMall</h2>
            <p className="mt-5 max-w-xl leading-8 text-ink-muted">A Mackdish-owned advertising network built for businesses that want to be seen beyond social media and search.</p>
            <div className="mt-8 flex flex-wrap gap-2">{["Advertiser campaigns","Publisher inventory","Country / county / city targeting","Responsive ad formats","Campaign dashboards","Website / WhatsApp destinations"].map(x=><span key={x} className="border border-ink-border px-3 py-2 text-xs">{x}</span>)}</div>
            <Button asChild size="lg" className="mt-9"><Link to="/trademall-ads">Explore TradeMall <ArrowRight/></Link></Button>
          </div>
          <a href="https://trademall.co.ke" target="_blank" rel="noreferrer" className="block min-h-64 bg-hero-step">
            <img src={getScreenshotUrl("https://trademall.co.ke")} alt="Preview of the TradeMall website" loading="lazy" className="h-full min-h-64 w-full object-cover object-top" />
          </a>
        </div>
      </article>

      <div className="mt-20">
        <SectionHeading eyebrow="Client work and platforms" title="Try them on your phone." description="Open a few, check how fast they load, and look for the kind of site or system you need."/>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {projects.map((project) => <ProjectCard key={project.name} project={project} />)}
        </div>
      </div>

      <div className="mt-20 border-t pt-10">
        <SectionHeading eyebrow="Behind the login" title="Systems the public does not see."/>
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          <article className="border p-7"><p className="text-xs font-bold uppercase text-primary">Education</p><h3 className="mt-3 font-display text-2xl font-semibold">School management workflows</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Fees, exams, student records, reports, payments and communication in one system, shaped around how Kenyan schools run.</p></article>
          <article className="border p-7"><p className="text-xs font-bold uppercase text-primary">Retail</p><h3 className="mt-3 font-display text-2xl font-semibold">Inventory and sales systems</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">Stock, purchases, sales, invoices, reporting, staff permissions and payments for retail and wholesale businesses.</p></article>
        </div>
      </div>
    </Container></section>
    <CTA title="Have a business problem that needs both marketing and technology?" primary="Start a conversation" to="/contact" secondary="Get a free audit" secondaryTo="/digital-audit" />
  </>;
}
