import { pageSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Building2, ShoppingBag, Wrench } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CTA, Container, PageHero, SectionHeading } from "@/components/marketing/layout";
import { industries } from "@/content/site";
import { pickProjects } from "@/content/projects";
export const Route = createFileRoute("/solutions")({
  head: () => ({ meta: [
    { title: "Solutions by Industry in Kenya | Mackdish Solutions" },
    { name: "description", content: "How Mackdish helps Kenyan shops, schools, property teams and online sellers with websites, marketing and software. See a real example for each." },
    { property: "og:title", content: "Solutions by Industry in Kenya | Mackdish Solutions" },
    { property: "og:description", content: "How Mackdish helps Kenyan shops, schools, property teams and online sellers with websites, marketing and software. See a real example for each." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:url", content: "https://mackdish.store/solutions" },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/solutions" }], scripts: pageSchema("/solutions", "Solutions by Industry in Kenya | Mackdish Solutions", "How Mackdish helps Kenyan shops, schools, property teams and online sellers with websites, marketing and software. See a real example for each.", "WebPage") }),
  component: Page,
});
function Page() {
  return <>
    <PageHero eyebrow="Solutions" title="Built around how your business sells." description="A shop, a school and a property agency lose customers in different places. Start with the one closest to yours." />
    <section className="py-20 sm:py-28"><Container><SectionHeading eyebrow="Industries" title="Where we can help first."/><div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{industries.map(({title,description,icon:Icon,example,to,linkLabel})=>{const project=pickProjects(example)[0];return <article key={title} className="service-panel flex flex-col p-7"><Icon className="size-6 text-primary"/><h2 className="mt-8 font-display text-xl font-semibold">{title}</h2><p className="mt-3 flex-1 text-sm leading-6 text-muted-foreground">{description}</p>{project&&<p className="mt-5 text-sm text-muted-foreground">Example: <a href={project.href} target="_blank" rel="noreferrer" className="font-semibold text-foreground underline underline-offset-4 hover:text-primary">{project.name}</a></p>}<Link to={to} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline">{linkLabel}<ArrowRight className="size-4"/></Link></article>})}</div></Container></section>
    <section className="border-y bg-muted/45 py-20"><Container className="grid gap-6 md:grid-cols-3">{[{title:"Get more enquiries",desc:"Use search, social media, TradeMall and WhatsApp together, aimed at one clear offer.",icon:ShoppingBag},{title:"Run the business better",desc:"Replace notebooks and scattered files with systems your team can use without help.",icon:Wrench},{title:"Something more specific",desc:"Hospitality, churches, community groups or another field: tell us how you work and we will plan around it.",icon:Building2}].map(({title,desc,icon:Icon})=><article key={title} className="bg-background p-8"><Icon className="size-6 text-primary"/><h2 className="mt-8 font-display text-xl font-semibold">{title}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{desc}</p><Button asChild variant="link" className="mt-4 px-0"><Link to="/contact">Discuss your business<ArrowRight/></Link></Button></article>)}</Container></section>
    <CTA title="Not sure which solution fits?" description="Start with the free digital audit and use it to decide what needs attention first." primary="Request a Free Audit" to="/digital-audit" />
  </>;
}
