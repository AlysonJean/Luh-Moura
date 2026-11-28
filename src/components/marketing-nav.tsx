import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonClass, NAV_GLASS } from "@/lib/ui";

type MarketingNavProps = {
  label: string;
  ctaHref: string;
  ctaLabel: string;
};

/** Cabeçalho das páginas internas. Mobile-first: voltar, monograma e ação principal cabem em 360px. */
export function MarketingNav({ label, ctaHref, ctaLabel }: MarketingNavProps) {
  return (
    <nav aria-label="Navegação da página" className="fixed top-3 sm:top-5 left-1/2 -translate-x-1/2 z-50 w-[min(94%,1200px)]">
      {/* Mesmo vidro da home (90%): o de 72% escurecia sobre fotos e o logo perdia contraste */}
      <div className={`${NAV_GLASS} flex items-center justify-between gap-2 rounded-full py-2 pl-2 pr-2 sm:pl-4 md:py-2.5`}>
        <Link
          href="/"
          aria-label="Voltar para a página inicial"
          className="flex h-11 min-w-11 items-center justify-center gap-2 rounded-full px-3 text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Voltar</span>
        </Link>

        <Link href="/" className="flex min-h-11 min-w-0 items-center gap-3 rounded-lg" aria-label={`Luh Moura · ${label}`}>
          <Logo variant="monograma" className="h-11 md:hidden" />
          <Logo variant="horizontal" className="hidden h-14 md:inline-block" />
          <span className="hidden lg:inline border-l border-border pl-3 text-xs font-medium uppercase tracking-[0.24em] text-muted truncate">
            {label}
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link href={ctaHref} className={buttonClass({ size: "sm", className: "px-4 sm:px-5" })}>
            {ctaLabel}
          </Link>
        </div>
      </div>
    </nav>
  );
}
