import { pageSchema } from "@/lib/seo";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Container, PageHero, SectionHeading } from "@/components/marketing/layout";
import { articles } from "@/content/site";
import { readTime } from "@/content/read-time";

export const Route = createFileRoute("/insights")({
  head: () => ({ meta: [
    { title: "Marketing & Business Guides for Kenya | Mackdish Solutions" }, { name: "description", content: "Practical insights for Kenyan businesses on digital marketing, SEO, advertising, TradeMall and business technology." }, { property: "og:title", content: "Marketing & Business Guides for Kenya | Mackdish Solutions" }, { property: "og:description", content: "Practical insights for Kenyan businesses on digital marketing, SEO, advertising, TradeMall and business technology." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" }, { property: "og:url", content: "https://mackdish.store/insights" },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/insights" }], scripts: pageSchema("/insights", "Marketing & Business Guides for Kenya | Mackdish Solutions", "Practical insights for Kenyan businesses on digital marketing, SEO, advertising, TradeMall and business technology.", "CollectionPage") }),
  component: Page,
});

function Page() {
  return <>
    <PageHero eyebrow="Insights" title="Straight answers for Kenyan businesses." description="Short guides on getting found, spending wisely on adverts and turning WhatsApp chats into sales." />
    <section className="py-20 sm:py-28"><Container><SectionHeading eyebrow="Guides" title="Read one, fix one thing." /><div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{articles.map((article)=><article key={article.slug} className="service-panel flex min-h-80 flex-col p-7 sm:p-8"><p className="text-xs font-bold uppercase text-primary">{article.category}</p><h2 className="mt-4 font-display text-2xl font-semibold leading-tight">{article.title}</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">{article.excerpt}</p><div className="mt-auto flex items-center justify-between pt-8"><span className="text-xs text-muted-foreground">{readTime(article.slug)}</span><Link to="/insights/$slug" params={{slug:article.slug}} className="inline-flex items-center gap-2 text-sm font-semibold text-primary">Read article<ArrowRight className="size-4"/></Link></div></article>)}</div></Container></section>
  </>;
}
