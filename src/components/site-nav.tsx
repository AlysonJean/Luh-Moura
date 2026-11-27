"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass } from "@/lib/ui";

const NAV_LINKS = [
  { href: "/quem-somos", label: "Quem Somos" },
  { href: "/procedimentos", label: "Procedimentos" },
  { href: "/metodologia", label: "Metodologia" },
  { href: "/tecnologia", label: "Tecnologia" },
  { href: "/criolipolise-em-casa", label: "Criolipólise em Casa" },
  { href: "/contato", label: "Contato" },
];

type SiteNavProps = {
  restrictedHref: string;
  restrictedLabel: string;
};

/** Cabeçalho da home. Mobile-first: monograma + menu recolhido; links na barra só a partir de xl. */
export function SiteNav({ restrictedHref, restrictedLabel }: SiteNavProps) {
  const [open, setOpen] = useState(false);

  return (
    <nav aria-label="Principal" className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 w-[min(94%,1280px)]">
      <div className="glass-card flex items-center justify-between gap-3 rounded-full py-2 pl-4 pr-2 sm:pl-6">
        <Link href="/" aria-label="Luh Moura, página inicial" className="flex items-center rounded-lg" onClick={() => setOpen(false)}>
          <Logo variant="monograma" className="h-10 sm:hidden" priority />
          <Logo variant="horizontal" className="hidden h-[50px] sm:inline-block" priority />
        </Link>

        <div className="hidden xl:flex items-center gap-6 text-xs font-medium uppercase tracking-[0.14em] text-muted">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap py-3 transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={restrictedHref} className={buttonClass({ size: "sm", className: "hidden sm:inline-flex" })}>
            {restrictedLabel}
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls="menu-principal"
            className="xl:hidden h-11 w-11 shrink-0 flex items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-principal"
          className="xl:hidden mt-2 glass-card rounded-3xl p-3 flex flex-col text-sm font-medium uppercase tracking-[0.16em] animate-in fade-in slide-in-from-top-2 duration-300"
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 items-center rounded-2xl px-4 transition-colors hover:bg-secondary hover:text-primary-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={restrictedHref}
            onClick={() => setOpen(false)}
            className={buttonClass({ className: "mt-2 w-full" })}
          >
            {restrictedLabel}
          </Link>
        </div>
      )}
    </nav>
  );
}
