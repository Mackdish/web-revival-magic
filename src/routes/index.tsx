import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, CTA, Eyebrow, SectionHeading } from "@/components/marketing/layout";
import { ProjectCard } from "@/components/marketing/project-card";
import { growthStages, services, industries } from "@/content/site";
import { pickProjects } from "@/content/projects";

import teamHero from "@/assets/mackdish-team-hero.jpg";
import { pageSchema } from "@/lib/seo";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [
    { title: "Websites, Marketing & Software in Kenya | Mackdish Solutions" },
    { name: "description", content: "Mackdish builds websites, online shops, marketing and business software for Kenyan businesses that want more enquiries. See live work and get a free audit." },
    { property: "og:title", content: "Websites, Marketing & Software in Kenya | Mackdish Solutions" },
    { property: "og:description", content: "Websites, online shops, marketing and business software from one team in Nairobi." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },{ property: "og:url", content: "https://mackdish.store/" },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/" }], scripts: pageSchema("/", "Mackdish Solutions", "Digital marketing, advertising, websites, software and automation for Kenyan businesses.") }),
  component: Home,
});

const featured = pickProjects("Intech Computer Shop", "Oscarinno", "Mango Secondary School");

function Home() {
  return <>
    <section className="home-hero bg-hero text-hero-foreground">
      <img src={teamHero} alt="Illustration of a Kenyan team collaborating on a digital project" width={1920} height={1088} className="home-hero-photo" fetchPriority="high" />
      <Container className="flex min-h-[620px] items-center py-14 lg:min-h-[650px] lg:py-16">
        <div className="max-w-xl animate-rise">
          <Eyebrow>Mackdish Solutions / Nairobi, Kenya</Eyebrow>
          <h1 className="font-display text-5xl font-bold uppercase leading-[.98] sm:text-6xl lg:text-7xl">Turn “how much?” <span className="text-primary">into a sale.</span></h1>
          <p className="mt-3 font-display text-xl font-semibold text-primary sm:text-2xl">Websites, marketing and software for Kenyan businesses.</p>
          <p className="mt-5 max-w-lg text-sm leading-7 text-hero-foreground/90 sm:text-base">You post, you advertise, people ask the price, then they go quiet. We help customers find you, answer their questions and make it easy to buy or reply.</p>
          <ul className="mt-6 grid max-w-lg gap-x-5 gap-y-3 sm:grid-cols-2">{["Ready for M-Pesa and WhatsApp", "Made for phones and mobile data", "Marketing and software in one team", "Real work you can open today"].map(item=><li key={item} className="flex gap-2 text-sm leading-6"><CheckCircle2 className="mt-1 size-4 shrink-0 text-primary" />{item}</li>)}</ul>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button asChild size="lg" className="cyan-action h-12 px-6 font-display text-base font-bold uppercase"><Link to="/digital-audit">Get a free digital audit<ArrowRight /></Link></Button>
            <Button asChild size="lg" variant="outline" className="h-12 border-primary bg-transparent px-6 font-display text-base font-bold uppercase text-primary"><Link to="/case-studies">See the work<ArrowRight /></Link></Button>
          </div>
        </div>
      </Container>
    </section>

    <section className="border-y border-primary/40 bg-ink"><Container className="grid grid-cols-2 sm:grid-cols-4">{["Get found","Get the click","Get the enquiry","Get the sale"].map((item,i)=><div key={item} className="flex items-center gap-3 border-border/60 px-3 py-7 sm:border-r sm:px-6 sm:last:border-r-0"><span className="font-display text-3xl font-bold text-primary">0{i+1}</span><span className="font-display text-base font-semibold uppercase sm:text-lg">{item}</span></div>)}</Container></section>

    <section className="py-20 sm:py-24"><Container><SectionHeading align="center" eyebrow="What we do" title="What do you need fixed first?" description="Pick one. You can add the rest later, and it will all work together."/><div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{services.map(({title,description,to,icon:Icon})=><Link key={to} to={to} className="service-panel group flex flex-col rounded-md p-7"><Icon className="size-9 text-primary"/><h3 className="mt-6 font-display text-2xl font-bold uppercase">{title}</h3><p className="mt-3 flex-1 text-sm leading-7 text-muted-foreground">{description}</p><span className="mt-6 inline-flex items-center gap-2 font-display font-bold uppercase text-primary">See {title}<ArrowRight className="size-4"/></span></Link>)}</div><div className="mt-10 text-center"><Button asChild size="lg" className="cyan-action h-12 font-display text-base font-bold uppercase"><Link to="/services">Explore all services<ArrowRight/></Link></Button></div></Container></section>

    <section className="border-y bg-muted/40 py-20 sm:py-24"><Container><SectionHeading align="center" eyebrow="Our work" title="Built by us. Live today." description="Open these on your phone and judge for yourself."/><div className="mt-12 grid gap-5 md:grid-cols-3">{featured.map((project)=><ProjectCard key={project.name} project={project}/>)}</div><div className="mt-10 text-center"><Button asChild size="lg" className="cyan-action h-12 font-display text-base font-bold uppercase"><Link to="/case-studies">See all our work<ArrowRight/></Link></Button></div></Container></section>

    <section className="border-y bg-ink py-20 sm:py-24"><Container><SectionHeading align="center" eyebrow="How it works" title="From first look to paid customer." description="We check each step, find where people are dropping off, and fix that one first."/><div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-5">{growthStages.map((stage,i)=><article key={stage.title} className="border-t border-primary/50 pt-5"><span className="font-display text-5xl font-bold text-primary">0{i+1}</span><h3 className="mt-4 font-display text-2xl font-bold uppercase">{stage.title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{stage.description}</p><p className="mt-4 text-xs leading-6 text-primary">{stage.items.join(" · ")}</p></article>)}</div><div className="mt-10 text-center"><Button asChild variant="outline" size="lg" className="h-12 border-primary font-display text-base font-bold uppercase text-primary"><Link to="/contact">Talk it through with us<ArrowRight/></Link></Button></div></Container></section>

    <section className="border-y bg-ink py-20 sm:py-24"><Container className="grid items-center gap-10 lg:grid-cols-[1.2fr_.8fr]"><div><Eyebrow>Pricing</Eyebrow><h2 className="font-display text-4xl font-bold uppercase sm:text-5xl">Monthly marketing from <span className="text-primary">KSh 15,000.</span></h2><p className="mt-5 max-w-2xl leading-8 text-muted-foreground">Advertising money is separate, and stays under your control. Websites, software and automation are quoted per project, and we agree the price before work starts.</p></div><div className="flex flex-wrap gap-4 lg:justify-end"><Button asChild size="lg" className="cyan-action h-12 font-display text-base font-bold uppercase"><Link to="/pricing">Compare packages<ArrowRight/></Link></Button><Button asChild variant="outline" size="lg" className="h-12 border-primary font-display text-base font-bold uppercase text-primary"><Link to="/contact">Get a project quote</Link></Button></div></Container></section>

    <section className="py-20 sm:py-24"><Container className="grid items-center gap-12 lg:grid-cols-2"><div><Eyebrow>Inside Mackdish</Eyebrow><h2 className="font-display text-4xl font-bold uppercase sm:text-5xl">TradeMall is our <span className="text-primary">advertising network.</span></h2><p className="mt-5 leading-8 text-muted-foreground">A Mackdish product. Use it to put your banner in front of more people, beyond Google and social media, and send them to your website or WhatsApp.</p><Button asChild size="lg" className="cyan-action mt-7 h-12 font-display text-base font-bold uppercase"><Link to="/trademall-ads">See TradeMall Ads<ArrowRight/></Link></Button></div><div className="border border-primary/40 bg-card">{[["Formats","728×90 · 300×250 · 320×50 · responsive"],["Location","Country · county · city"],["Audience","Device · browser / OS · category"],["Timing","Run it only while the offer is on"],["Destination","Website · landing page · WhatsApp"]].map(([label,value])=><div key={label} className="grid grid-cols-[.7fr_1.3fr] gap-4 border-b px-5 py-5 last:border-b-0"><p className="font-display text-lg font-bold uppercase text-primary">{label}</p><p className="text-sm leading-6 text-muted-foreground">{value}</p></div>)}</div></Container></section>

    <section className="py-20 sm:py-24"><Container><SectionHeading align="center" eyebrow="Who we work with" title="A plan for how you sell."/><div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{industries.map(({title,description,icon:Icon})=><article key={title} className="service-panel rounded-md p-6"><Icon className="size-7 text-primary"/><h3 className="mt-5 font-display text-2xl font-bold uppercase">{title}</h3><p className="mt-3 text-sm leading-7 text-muted-foreground">{description}</p></article>)}</div><div className="mt-10 text-center"><Button asChild variant="outline" size="lg" className="h-12 border-primary font-display text-base font-bold uppercase text-primary"><Link to="/solutions">See solutions by industry<ArrowRight/></Link></Button></div></Container></section>

    <section className="border-t bg-muted/40 py-20 sm:py-24"><Container><SectionHeading align="center" eyebrow="A practical start" title="What the first 90 days look like."/><div className="mt-12 grid gap-10 md:grid-cols-3">{[{t:"First 30 days",d:"We check how customers find and reach you, fix the basics and agree what to measure."},{t:"Days 31–60",d:"We launch the most promising channel, sharpen the offer and make it easier to contact you."},{t:"Days 61–90",d:"We look at real enquiries together, fix the weak points and decide where to spend more."}].map(x=><article key={x.t} className="border-t-2 border-primary pt-5"><h3 className="font-display text-2xl font-bold uppercase text-primary">{x.t}</h3><p className="mt-4 leading-8 text-muted-foreground">{x.d}</p></article>)}</div></Container></section>
    <CTA title="See what is costing you enquiries." description="Send your website, page or business name. You get a short audit within 2 working days, free." primary="Get my free audit" to="/digital-audit" secondary="Talk to Mackdish" />
    <section className="bg-ink py-8"><Container className="flex flex-wrap items-center justify-between gap-4 text-sm text-muted-foreground"><p>Already working with us? Send project requests and follow them from your account.</p><Link to="/account" className="inline-flex items-center gap-2 font-semibold text-primary hover:underline">Open my account<ArrowRight className="size-4"/></Link></Container></section>
  </>;
}
