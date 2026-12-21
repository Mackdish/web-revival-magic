import { useState } from "react";
import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { contact } from "@/content/site";

const WHATSAPP_BASE = contact.whatsapp;

function Field({ label, name, type = "text", required = true, placeholder, autoComplete }: { label: string; name: string; type?: string; required?: boolean; placeholder?: string; autoComplete?: string }) {
  return <div className="grid gap-2"><Label htmlFor={name}>{label}{required && <span className="text-primary"> *</span>}</Label><Input id={name} name={name} type={type} required={required} placeholder={placeholder} autoComplete={autoComplete} className="h-11" /></div>;
}

export function ContactForm({ context }: { context?: string | undefined }) {
  const [messageUrl, setMessageUrl] = useState<string | null>(null);

  if (messageUrl) {
    return <div className="flex min-h-80 flex-col items-center justify-center border border-primary/20 bg-primary/5 p-8 text-center">
      <MessageCircle className="size-12 text-primary" />
      <h2 className="mt-5 font-display text-2xl font-semibold">Now press send in WhatsApp.</h2>
      <p className="mt-3 max-w-md text-muted-foreground">We opened WhatsApp with your message written. It reaches Mackdish only when you send it. If WhatsApp did not open, use the button below.</p>
      <Button asChild size="lg" className="mt-6"><a href={messageUrl} target="_blank" rel="noreferrer"><MessageCircle />Open WhatsApp message</a></Button>
      <Button variant="ghost" className="mt-3" onClick={() => setMessageUrl(null)}>Write another message</Button>
    </div>;
  }

  return <form className="grid gap-5" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const message = [
      "Hi Mackdish, I'd like to discuss a project.",
      context ? `I'm interested in the ${context}.` : "",
      "",
      `Name: ${data.get("name")}`,
      `Business: ${data.get("company") || "Not provided"}`,
      `Phone / WhatsApp: ${data.get("phone")}`,
      `Website or social: ${data.get("website") || "Not provided"}`,
      `What I need: ${data.get("message")}`,
    ].filter(Boolean).join("\n");
    const url = `${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setMessageUrl(url);
  }}>
    <div className="grid gap-5 sm:grid-cols-2"><Field label="Name" name="name" autoComplete="name" /><Field label="Business name" name="company" required={false} autoComplete="organization" /><Field label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" placeholder="07…" /><Field label="Website or social page" name="website" required={false} placeholder="yourshop.co.ke or @yourshop" /></div>
    <div className="grid gap-2"><Label htmlFor="message">What do you need help with? <span className="text-primary">*</span></Label><textarea id="message" name="message" required className="min-h-32 rounded-md border bg-background p-3 text-sm outline-none focus:ring-2 focus:ring-ring" placeholder="For example: more WhatsApp enquiries, a new website, Google visibility, or a business system." /></div>
    <Button size="lg"><MessageCircle />Continue in WhatsApp</Button>
    <p className="text-xs leading-5 text-muted-foreground">This opens WhatsApp with your message ready. Nothing is sent until you press send.</p>
  </form>;
}

export function AuditForm() {
  const [messageUrl, setMessageUrl] = useState<string | null>(null);

  if (messageUrl) {
    return <div className="flex min-h-80 flex-col items-center justify-center border border-primary/20 bg-primary/5 p-8 text-center">
      <MessageCircle className="size-12 text-primary" />
      <h2 className="mt-5 font-display text-2xl font-semibold">Send your request in WhatsApp.</h2>
      <p className="mt-3 max-w-md text-muted-foreground">Your request has not been submitted here. Send the prepared message in WhatsApp so it reaches Mackdish. We’ll prepare your short audit within 2 working days after receiving it.</p>
      <Button asChild size="lg" className="mt-6"><a href={messageUrl} target="_blank" rel="noreferrer"><MessageCircle />Open WhatsApp message</a></Button>
      <Button variant="ghost" className="mt-3" onClick={() => setMessageUrl(null)}>Prepare another request</Button>
    </div>;
  }

  return <form className="grid gap-5" onSubmit={(event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const message = [
      "Hi Mackdish, I'd like my free digital audit.",
      "",
      `Name: ${data.get("name")}`,
      `Phone / WhatsApp: ${data.get("phone")}`,
      `Website, social page or business: ${data.get("website")}`,
      "",
      "Please send me the short audit and the first three changes you would make.",
    ].join("\n");
    setMessageUrl(`${WHATSAPP_BASE}?text=${encodeURIComponent(message)}`);
  }}>
    <Field label="Name" name="name" autoComplete="name" />
    <Field label="Phone / WhatsApp" name="phone" type="tel" autoComplete="tel" placeholder="07…" />
    <Field label="Website, social page or business name" name="website" placeholder="yourshop.co.ke, @yourshop or your shop name" />
    <Button size="lg" className="w-full"><MessageCircle />Prepare WhatsApp request</Button>
    <p className="text-xs leading-5 text-muted-foreground">Prepare your message, then open WhatsApp and send it. Your request reaches Mackdish only when you send the message; your audit follows within 2 working days of receipt.</p>
  </form>;
}
