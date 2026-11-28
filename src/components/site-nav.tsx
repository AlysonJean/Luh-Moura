"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { WhatsappIcon } from "@/components/whatsapp-icon";
import { buttonClass, NAV_GLASS } from "@/lib/ui";

const NAV_LINKS = [
  { href: "/procedimentos", label: "Procedimentos" },
  { href: "/criolipolise-em-casa", label: "Criolipólise em Casa" },
  { href: "/tecnologia", label: "Tecnologia" },
  { href: "/metodologia", label: "Metodologia" },
  { href: "/quem-somos", label: "Quem Somos" },
  { href: "/contato", label: "Contato" },
];

type SiteNavProps = {
  /** Ação principal (WhatsApp da clínica, com mensagem pronta). */
  ctaHref: string;
  ctaLabel: string;
  /** Acesso da paciente ao portal (o proxy leva ao login quando não há sessão). */
  portalHref: string;
  portalLabel: string;
};

/**
 * Cabeçalho da home. Mobile-first: monograma, "Agendar" sempre visível e menu recolhido (com o seletor de tema dentro);
 * o tema entra na barra a partir de sm e os links a partir de xl. O botão principal leva ao WhatsApp, não ao login.
 */
export function SiteNav({ ctaHref, ctaLabel, portalHref, portalLabel }: SiteNavProps) {
  const [open, setOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);

  // Menu aberto: fecha com Esc (o foco volta ao botão), com toque ou clique fora dele e quando o foco do teclado sai
  // do menu (senão o próximo elemento focado ficaria escondido embaixo dele: WCAG 2.4.11)
  useEffect(() => {
    if (!open) return;
    const nav = navRef.current;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      // Durante a transição circular do tema (View Transition) o toque cai no <html>: não conta como toque fora
      if (e.target === document.documentElement) return;
      if (!nav?.contains(e.target as Node)) setOpen(false);
    };
    const onFocusOut = (e: FocusEvent) => {
      const to = e.relatedTarget as Node | null;
      if (to && !nav?.contains(to)) setOpen(false); // sem destino (troca de janela ou de app), o menu continua aberto
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    nav?.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
      nav?.removeEventListener("focusout", onFocusOut);
    };
  }, [open]);

  return (
    <nav ref={navRef} aria-label="Principal" className="fixed left-1/2 top-3 z-50 w-[min(94%,1280px)] -translate-x-1/2 sm:top-5 2xl:w-[min(94%,1360px)]">
      {/* Logo: monograma de 44px no celular (alvo de toque) e horizontal de 56px a partir de sm (201px de largura, acima do mínimo de 180px).
          Em xl o vão mínimo volta a 8px: numa janela de 1280px com a barra de rolagem do Windows (1263px úteis) sobram ~10px entre
          os blocos (a área de proteção do logo pede ~9px) e o botão Agendar não encosta na borda da pílula. */}
      <div className={`${NAV_GLASS} flex items-center justify-between gap-2 rounded-full py-2 pl-4 pr-2 sm:gap-3 sm:py-2.5 sm:pl-6 xl:gap-2`}>
        <Link href="/" aria-label="Luh Moura, página inicial" className="flex shrink-0 items-center rounded-lg" onClick={() => setOpen(false)}>
          <Logo variant="monograma" className="h-11 sm:hidden" />
          <Logo variant="horizontal" className="hidden h-14 sm:inline-block" />
        </Link>

        <div className="hidden items-center gap-5 text-xs font-medium uppercase tracking-[0.14em] text-muted xl:flex">
          {NAV_LINKS.map((link) => (
            <Link key={link.href} href={link.href} className="whitespace-nowrap py-3 transition-colors hover:text-foreground">
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex">
            <ThemeToggle />
          </div>
          <Link
            href={portalHref}
            className="hidden min-h-11 items-center whitespace-nowrap px-2 text-xs font-medium uppercase tracking-[0.16em] text-muted transition-colors hover:text-foreground 2xl:inline-flex"
          >
            {portalLabel}
          </Link>
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${ctaLabel} pelo WhatsApp (abre em nova aba)`}
            className={buttonClass({ size: "sm", className: "gap-2 px-4" })}
          >
            <WhatsappIcon className="h-4 w-4 max-[359px]:hidden" />
            {ctaLabel}
          </a>
          <button
            ref={toggleRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            aria-controls={open ? "menu-principal" : undefined}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary xl:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="menu-principal"
          className={`${NAV_GLASS} mt-2 flex max-h-[calc(100svh_-_6rem)] flex-col sm:max-h-[calc(100svh_-_7rem)] overflow-y-auto overscroll-contain rounded-3xl p-3 text-sm font-medium uppercase tracking-[0.16em] animate-in fade-in slide-in-from-top-2 duration-300 xl:hidden`}
        >
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setOpen(false)}
              className="flex min-h-12 shrink-0 items-center rounded-2xl px-4 transition-colors hover:bg-secondary hover:text-primary-ink"
            >
              {link.label}
            </Link>
          ))}
          <Link
            href={portalHref}
            onClick={() => setOpen(false)}
            className="flex min-h-12 shrink-0 items-center rounded-2xl px-4 text-muted transition-colors hover:bg-secondary hover:text-primary-ink"
          >
            {portalLabel}
          </Link>
          {/* No celular o seletor de tema mora aqui, para a barra caber em 320px */}
          <div className="flex min-h-12 shrink-0 items-center justify-between rounded-2xl pl-4 text-muted sm:hidden">
            Tema
            <ThemeToggle size="sm" />
          </div>
          <a
            href={ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => setOpen(false)}
            className={buttonClass({ className: "mt-2 w-full shrink-0" })}
          >
            <WhatsappIcon className="h-5 w-5" />
            Agendar avaliação
            <span className="sr-only"> (abre o WhatsApp em nova aba)</span>
          </a>
        </div>
      )}
    </nav>
  );
}
