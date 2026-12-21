import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
const logoAsset = { url: "/logo.svg" };

export function Brand() {
  return (
    <Link
      to="/"
      className="group inline-flex items-center gap-3"
      aria-label="Mackdish Solutions home"
    >
      <img
        src={logoAsset.url}
        alt=""
        className="h-11 w-auto object-contain"
      />
      {/* The lettering inside the logo is dark, so spell the name out on dark backgrounds. */}
      <span className="font-display text-lg font-bold uppercase leading-none">Mackdish<span className="block text-xs text-primary">Solutions</span></span>
    </Link>
  );
}

export function TextLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <Link
      to={to}
      className="group inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-primary"
    >
      {children}
      <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
    </Link>
  );
}
