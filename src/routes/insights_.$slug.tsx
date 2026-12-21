import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/marketing/layout";
import { articleBodies } from "@/content/article-bodies";
import { readTime } from "@/content/read-time";
import { articles } from "@/content/site";
import { articleSchema } from "@/lib/seo";

export const Route = createFileRoute("/insights_/$slug")({
  loader: ({ params }) => {
    const article = articles.find((item) => item.slug === params.slug);
    if (!article) throw notFound();
    return { article };
  },
  head: ({ loaderData }) => loaderData ? ({ meta: [
    { title: loaderData.article.title + " | Mackdish" },
    { name: "description", content: loaderData.article.excerpt },
    { property: "og:title", content: loaderData.article.title },
    { property: "og:description", content: loaderData.article.excerpt },
    { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:url", content: "https://mackdish.store/insights/" + loaderData.article.slug },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/insights/" + loaderData.article.slug }], scripts: articleSchema(loaderData.article) }) : ({ meta: [{ title: "Unavailable | Mackdish Insights" }, { name: "description", content: "This Mackdish insight is unavailable." }, { property: "og:title", content: "Unavailable | Mackdish Insights" }, { property: "og:description", content: "This Mackdish insight is unavailable." }, { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" }, { name: "robots", content: "noindex" }] }),
  component: Page,
});

function Page() {
  const { article } = Route.useLoaderData();
  const body = articleBodies[article.slug];
  const more = articles.filter((item) => item.slug !== article.slug).sort((a, b) => Number(b.category === article.category) - Number(a.category === article.category)).slice(0, 2);
  return <article className="py-16 sm:py-24"><Container className="max-w-3xl">
    <Link to="/insights" className="inline-flex items-center gap-2 text-sm font-semibold text-primary"><ArrowLeft className="size-4"/>All guides</Link>
    <p className="mt-10 text-xs font-bold uppercase text-primary">{article.category} · {readTime(article.slug)}</p>
    <h1 className="mt-5 font-display text-4xl font-semibold leading-tight sm:text-5xl">{article.title}</h1>
    <p className="mt-6 text-xl leading-8 text-muted-foreground">{body?.intro ?? article.excerpt}</p>
    {body?.sections.map((section) => <section key={section.heading} className="mt-12">
      <div>
        <h2 className="font-display text-2xl font-semibold sm:text-3xl">{section.heading}</h2>
        {section.paragraphs?.map((text) => <p key={text} className="mt-4 text-base leading-8 text-foreground/90">{text}</p>)}
        {section.list && <ul className="mt-5 list-disc space-y-2 pl-5 text-base leading-7 text-foreground/90 marker:text-primary">{section.list.map((item) => <li key={item} className="pl-1">{item}</li>)}</ul>}
      </div>
    </section>)}
    <aside className="mt-14 border border-primary/40 bg-card p-7 sm:p-8">
      <p className="font-display text-2xl font-bold uppercase">Want a second pair of eyes?</p>
      <p className="mt-3 text-sm leading-7 text-muted-foreground">Send us your website, page or business name. We’ll tell you the first three things we would change.</p>
      <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-4"><Button asChild size="lg"><Link to="/digital-audit">Get a free digital audit<ArrowRight/></Link></Button>{body && body.next.to !== "/digital-audit" && <Link to={body.next.to} className="text-sm font-semibold text-primary hover:underline">{body.next.label}</Link>}</div>
    </aside>
    <nav aria-label="More guides" className="mt-14 border-t pt-8"><p className="text-xs font-bold uppercase text-primary">Read next</p><ul className="mt-4 space-y-4">{more.map((item) => <li key={item.slug}><Link to="/insights/$slug" params={{ slug: item.slug }} className="font-display text-xl font-semibold hover:text-primary">{item.title}</Link></li>)}</ul></nav>
  </Container></article>;
}
