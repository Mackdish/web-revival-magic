import { articleBodies } from "./article-bodies";

/** Reading time from the real word count, at 200 words a minute. */
export function readTime(slug: string) {
  const body = articleBodies[slug];
  if (!body) return "1 min read";
  const text = [body.intro, ...body.sections.flatMap((s) => [s.heading, ...(s.paragraphs ?? []), ...(s.list ?? [])])].join(" ");
  return `${Math.max(1, Math.round(text.split(/\s+/).length / 200))} min read`;
}
