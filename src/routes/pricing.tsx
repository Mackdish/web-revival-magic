import { pageSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CTA, Container, PageHero, SectionHeading } from "@/components/marketing/layout";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [{ title: "Digital Marketing Prices in Kenya | Mackdish Solutions" }, { name: "description", content: "Digital marketing packages from KSh 15,000 per month, with advertising spend separate." }, { property: "og:title", content: "Digital Marketing Prices in Kenya | Mackdish Solutions" }, { property: "og:description", content: "Digital marketing packages from KSh 15,000 per month, with advertising spend separate." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { property: "og:url", content: "https://mackdish.store/pricing" }], links: [{ rel: "canonical", href: "https://mackdish.store/pricing" }], scripts: pageSchema("/pricing", "Digital Marketing Prices in Kenya | Mackdish Solutions", "Digital marketing packages from KSh 15,000 per month, with advertising spend separate.", "WebPage") }),
  component: Page,
});

const plans = [
  { name: "Starter", price: "KSh 15,000", subtitle: "For a business that needs regular posting and correct profiles.", items: ["Facebook + Instagram management","8–12 content pieces","Content planning","Profile optimisation","WhatsApp contact button","Google Business optimisation","Monthly reporting"] },
  { name: "Growth", price: "KSh 30,000", subtitle: "For a business ready to add adverts and get more enquiries.", popular: true, items: ["Everything in Starter, plus:","12–16 content pieces","Reels / short-form content","Meta Ads management","TradeMall advertising","WhatsApp enquiry path","Landing-page optimisation","Campaign reporting"] },
  { name: "Scale", price: "From KSh 50,000", subtitle: "For a business using several channels that needs deeper tracking and strategy.", items: ["Everything in Growth, plus:","Google Ads management","SEO programme","Retargeting","Conversion tracking","Strategy sessions","Deeper reporting","Website and landing-page work"] },
];

function Page() { return <>
  <PageHero eyebrow="Pricing" title="Know the starting point before we talk." description="Monthly marketing starts at KSh 15,000. Advertising money is separate, and stays under your control." />
  <section className="py-20 sm:py-28"><Container><SectionHeading eyebrow="Monthly marketing" title="Three starting points." description="These fees cover planning, creating, managing and improving your marketing. What you pay Meta, Google or TradeMall for adverts is extra."/><div className="mt-12 grid gap-5 lg:grid-cols-3">{plans.map(p=><article key={p.name} className={`relative flex flex-col border p-7 sm:p-8 ${p.popular?"border-primary bg-card ring-1 ring-primary":""}`}>{p.popular&&<span className="absolute right-5 top-5 text-xs font-bold uppercase text-primary">Recommended</span>}<p className="text-xs font-bold uppercase text-primary">{p.name}</p><h2 className="mt-5 font-display text-3xl font-semibold">{p.price}<span className="text-sm font-normal text-muted-foreground"> / month</span></h2><p className="mt-4 min-h-16 text-sm leading-6 text-muted-foreground">{p.subtitle}</p><ul className="mt-7 space-y-3">{p.items.map(item=><li key={item} className="flex gap-3 text-sm"><Check className="mt-0.5 size-4 shrink-0 text-primary"/>{item}</li>)}</ul><Button asChild className="mt-9 w-full" variant={p.popular?"default":"outline"}><Link to="/contact" search={{plan:p.name}}>Talk about {p.name}<ArrowRight/></Link></Button></article>)}</div>
  <div className="mt-10 grid gap-4 border-t pt-8 md:grid-cols-3"><div><p className="font-semibold">Starting with adverts</p><p className="mt-2 text-sm text-muted-foreground">Begin with a small test. Spend more only when you know which offer brings useful enquiries.</p></div><div><p className="font-semibold">Your advertising budget</p><p className="mt-2 text-sm text-muted-foreground">Paid separately from our fee, so you can always see what went on adverts and what went on work.</p></div><div><p className="font-semibold">Websites and software</p><p className="mt-2 text-sm text-muted-foreground">Quoted per project. The price depends on the number of pages or products, payments, connections to other systems, and who prepares the content.</p></div></div>
  </Container></section>
  <CTA title="Need a website, software system or automation?" description="Tell us what it must do. We agree the scope and price before work starts." primary="Discuss a project" to="/contact" secondary="Get a free audit" secondaryTo="/digital-audit" />
</>; }
