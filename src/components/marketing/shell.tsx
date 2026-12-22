import type { ReactNode } from "react";
import { SiteHeader } from "@/components/marketing/header";
import { SiteFooter } from "@/components/marketing/footer";
import { ScrollAnimations } from "@/components/marketing/scroll-animations";

/** Header, footer and mobile contact bar around every public page. */
export function MarketingShell({ children }: { children: ReactNode }) {
  return (
    <div className="marketing-site">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <SiteHeader />
      <ScrollAnimations>{children}</ScrollAnimations>
      <SiteFooter />
      <div className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 p-2 shadow-lg backdrop-blur sm:hidden">
        <div className="mx-auto grid max-w-lg grid-cols-2 gap-2">
          <a
            href="tel:+254705186502"
            className="inline-flex h-11 items-center justify-center rounded-md border bg-background px-3 text-sm font-semibold text-foreground"
          >
            Call 0705 186 502
          </a>
          <a
            href="https://wa.me/254705186502?text=Hi%20Mackdish%2C%20I%27d%20like%20to%20discuss%20my%20business."
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-11 items-center justify-center rounded-md bg-primary px-3 text-sm font-semibold text-primary-foreground"
          >
            WhatsApp us
          </a>
        </div>
      </div>
    </div>
  );
}
