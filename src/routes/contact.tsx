import { pageSchema } from "@/lib/seo";
import { createFileRoute, useSearch } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { contact } from "@/content/site";
import { ContactForm } from "@/components/marketing/forms";
import { Container, PageHero, SectionHeading } from "@/components/marketing/layout";

const { phone: PHONE, email: EMAIL, whatsapp: WHATSAPP } = contact;

export const Route = createFileRoute("/contact")({
  validateSearch: (search: Record<string, unknown>) => {
    const params: { plan?: string; source?: string } = {};
    if (typeof search["plan"] === "string") params.plan = search["plan"];
    if (typeof search["source"] === "string") params.source = search["source"];
    return params;
  },
  head: () => ({ meta: [
    { title: "Contact Mackdish Solutions | Nairobi, Kenya" },
    { name: "description", content: "Talk to Mackdish Solutions about digital marketing, TradeMall advertising, websites, software and automation in Kenya." },
    { property: "og:title", content: "Contact Mackdish Solutions | Nairobi, Kenya" },
    { property: "og:description", content: "Start a direct conversation about marketing, advertising, websites, software or automation." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    { property: "og:url", content: "https://mackdish.store/contact" },
  ], links: [{ rel: "canonical", href: "https://mackdish.store/contact" }], scripts: pageSchema("/contact", "Contact Mackdish Solutions | Nairobi, Kenya", "Talk to Mackdish Solutions about digital marketing, TradeMall advertising, websites, software and automation in Kenya.", "ContactPage") }),
  component: Page,
});

function Page() {
  const { plan, source } = useSearch({ from: "/contact" });
  const context = plan ? `${plan} package` : source ? source.replace(/-/g, " ") : undefined;
  const whatsappText = encodeURIComponent(
    plan
      ? `Hi Mackdish, I'm interested in the ${plan} package.`
      : source
        ? `Hi Mackdish, I came from ${source.replace(/-/g, " ")} and I'd like to discuss a project.`
        : "Hi Mackdish, I'd like to discuss my business."
  );

  return <>
    <PageHero eyebrow="Contact" title="Tell us what you want to improve or build." description="Message, call or email us, or answer five short questions and send them on WhatsApp." />
    <section className="py-20 sm:py-28"><Container className="grid gap-14 lg:grid-cols-[.72fr_1.28fr]">
      <div>
        <SectionHeading eyebrow="Start here" title="Choose what is easiest." description="If you know what you need, WhatsApp is fastest. If you are not sure yet, the form will help you describe it."/>
        <div className="mt-8 space-y-3">
          <a href={`${WHATSAPP}?text=${whatsappText}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 border p-5 transition-transform duration-200 hover:translate-x-1">
            <MessageCircle className="size-5 text-primary"/>
            <div><p className="font-semibold">WhatsApp Mackdish</p><p className="text-sm text-muted-foreground">{plan ? `Start a chat about the ${plan} package.` : source ? `Continue from ${source.replace(/-/g, " ")}.` : "Start a direct conversation with Mackdish."}</p></div>
          </a>
          <a href={contact.phoneHref} className="flex items-center gap-4 border p-5 transition-transform duration-200 hover:translate-x-1">
            <Phone className="size-5 text-primary"/><div><p className="font-semibold">{PHONE}</p><p className="text-sm text-muted-foreground">Call Mackdish directly.</p></div>
          </a>
          <a href={`mailto:${EMAIL}`} className="flex items-center gap-4 border p-5 transition-transform duration-200 hover:translate-x-1">
            <Mail className="size-5 text-primary"/><div><p className="font-semibold">{EMAIL}</p><p className="text-sm text-muted-foreground">Email for project and business enquiries.</p></div>
          </a>
          <div className="flex items-center gap-4 border p-5"><MapPin className="size-5 text-primary"/><div><p className="font-semibold">{contact.address}</p><p className="text-sm text-muted-foreground">{contact.hours}</p></div></div>
        </div>
      </div>
      <div className="border p-6 sm:p-8"><ContactForm context={context} /></div>
    </Container></section>
  </>;
}
