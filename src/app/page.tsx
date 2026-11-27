import Link from "next/link";
import Image from "next/image";
import { SeloScript } from "@/components/selo-script";
import type { SVGProps } from "react";
import { Sparkles, ArrowRight, ShieldCheck, Award, Instagram, Heart } from "lucide-react";
import { auth } from "@/lib/auth";
import { Logo } from "@/components/logo";
import { SiteNav } from "@/components/site-nav";
import { buttonClass } from "@/lib/ui";
import { clinicWhatsappUrl } from "@/lib/clinic";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Luh Moura | Estética Avançada",
  description: "Procedimentos de estética avançada e acompanhamento exclusivo com Dra. Luh Moura.",
  openGraph: {
    title: "Luh Moura | Estética Avançada",
    description: "Procedimentos de estética avançada e acompanhamento exclusivo com Dra. Luh Moura.",
  },
};

const AGENDAR_URL = clinicWhatsappUrl("Olá! Gostaria de agendar uma avaliação.");

const FOOTER_LINKS = [
  { href: "/quem-somos", label: "Quem Somos" },
  { href: "/procedimentos", label: "Procedimentos" },
  { href: "/metodologia", label: "Metodologia" },
  { href: "/tecnologia", label: "Tecnologia" },
  { href: "/criolipolise-em-casa", label: "Criolipólise em Casa" },
  { href: "/duvidas-frequentes", label: "Dúvidas Frequentes" },
  { href: "/contato", label: "Contato VIP" },
];

export default async function Home() {
  const session = await auth();
  const role = session?.user?.role;

  const restrictedHref = role === "PATIENT" ? "/portal" : role === "ADMIN" || role === "ASSISTANT" ? "/admin" : "/login";
  const restrictedLabel = role === "PATIENT" ? "Meu Portal" : role === "ADMIN" || role === "ASSISTANT" ? "Painel Admin" : "Acesso Restrito";

  return (
    <div className="min-h-screen bg-background relative">
      {/* Fundo: textura e brilhos. Os brilhos grandes ficam só em telas maiores (pesam no celular). */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10 bg-background mesh-bg">
        <Image src="/images/hero-bg.webp" alt="" fill priority sizes="100vw" className="object-cover opacity-40 dark:opacity-10" />
        <div className="hidden md:block absolute top-[5%] right-[5%] h-[40rem] w-[40rem] rounded-full bg-primary/10 blur-[100px]" />
        <div className="hidden md:block absolute bottom-[5%] left-[5%] h-[40rem] w-[40rem] rounded-full bg-secondary/30 blur-[100px]" />
      </div>

      <SiteNav restrictedHref={restrictedHref} restrictedLabel={restrictedLabel} />

      <main className="relative mx-auto max-w-7xl px-5 sm:px-8 pt-32 sm:pt-44 md:pt-52 pb-20 sm:pb-32">
        {/* Abertura */}
        <div className="flex flex-col items-center text-center gap-8 sm:gap-10 max-w-4xl mx-auto sda-reveal">
          <div className="inline-flex items-center gap-3 rounded-full border border-border bg-card/80 px-4 py-2 sm:px-6 eyebrow tracking-[0.24em] text-muted">
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-ping" />
            Protocolos Exclusivos • Belo Horizonte
          </div>

          <h1 className="font-serif font-light text-[length:var(--font-size-hero)] leading-[0.95] tracking-[-0.01em] text-foreground text-balance">
            Excelência em <br />
            <span className="italic text-gradient-rose">Harmonização.</span>
          </h1>

          <p className="text-lg sm:text-xl font-light text-muted leading-relaxed max-w-2xl">
            Aliando ciência avançada a uma visão artística única para revelar sua melhor versão. Experiências sob medida em um ambiente de absoluto requinte.
          </p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row sm:gap-4 pt-2">
            <a href={AGENDAR_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ size: "lg", block: true })}>
              <MessageConnection className="h-5 w-5" />
              Agendar avaliação
            </a>
            <Link href="/portal" className={buttonClass({ variant: "outline", size: "lg", block: true, className: "group bg-card/60 backdrop-blur-sm" })}>
              Meu portal de evolução
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
          </div>
        </div>

        {/* Destaques */}
        <div className="mt-20 sm:mt-32 bento-grid sda-reveal">
          {/* Selo da marca */}
          <div className="md:col-span-4 lg:col-span-3 relative overflow-hidden glass-card rounded-[1.5rem] sm:rounded-[2.5rem] p-7 sm:p-12 space-y-6 sm:space-y-8 transition-transform duration-700 md:hover:-translate-y-2">
            <div className="absolute -top-8 -right-8 h-32 w-32 sm:-top-12 sm:-right-12 sm:h-48 sm:w-48 rounded-full overflow-hidden border-[6px] border-card shadow-xl shadow-primary/10">
              <Image src="/images/seal-heritage.webp" alt="" fill sizes="200px" className="object-cover" />
            </div>
            <div className="h-14 w-14 sm:h-16 sm:w-16 rounded-2xl bg-primary flex items-center justify-center relative z-10">
              <Award className="h-7 w-7 sm:h-8 sm:w-8 text-primary-foreground" />
            </div>
            <div className="space-y-4 relative z-10 max-w-md">
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
                O Selo <span className="italic">Luh Moura</span>
              </h2>
              <p className="text-muted text-base sm:text-lg font-light leading-relaxed">
                Mais que tratamentos, entregamos um legado de cuidado. Cada detalhe é planejado para que sua jornada seja tão impecável quanto o resultado.
              </p>
            </div>
            <div className="h-px w-full bg-gradient-to-r from-primary/40 to-transparent relative z-10" />
            <div className="flex flex-wrap gap-3 relative z-10">
              <span className="px-4 py-2 rounded-full bg-secondary text-xs font-medium uppercase tracking-[0.16em] text-primary-ink">Naturalidade</span>
              <span className="px-4 py-2 rounded-full bg-secondary text-xs font-medium uppercase tracking-[0.16em] text-primary-ink">Precisão</span>
            </div>
          </div>

          {/* Cuidado */}
          <div className="md:col-span-2 lg:col-span-1 glass-card rounded-[1.5rem] sm:rounded-[2.5rem] p-8 sm:p-10 flex flex-col items-center justify-center text-center gap-3 transition-transform duration-700 md:hover:-translate-y-2">
            <Heart className="h-9 w-9 text-primary-ink sda-float" />
            <span className="eyebrow tracking-[0.2em] text-muted">Cuidado Genuíno</span>
          </div>

          {/* Privacidade: superfície Vinho fixa nos dois temas */}
          <div className="md:col-span-2 lg:col-span-2 rounded-[1.5rem] sm:rounded-[2.5rem] p-8 sm:p-10 space-y-5 bg-[var(--lm-vinho)] text-[var(--lm-porcelana)] border border-white/10 shadow-2xl shadow-black/20 transition-transform duration-700 md:hover:-translate-y-2 sda-reveal">
            <div className="h-12 w-12 rounded-2xl bg-metal flex items-center justify-center">
              <ShieldCheck className="h-6 w-6 text-[var(--lm-noir)]" />
            </div>
            <h3 className="font-serif text-3xl font-light">Privacidade <span className="italic">total</span></h3>
            <p className="text-sm sm:text-base font-light text-[var(--lm-porcelana)]/75">Sua jornada protegida por criptografia de ponta e sigilo absoluto.</p>
          </div>

          {/* Assinatura */}
          <div className="md:col-span-3 lg:col-span-2 relative overflow-hidden rounded-[1.5rem] sm:rounded-[2.5rem] min-h-[22rem] transition-transform duration-700 md:hover:-translate-y-2 sda-reveal">
            <Image src="/images/dra-assinatura.webp" alt="Dra. Luh Moura" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover object-top" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 p-7 sm:p-10 space-y-2">
              <p className="font-serif italic text-2xl text-white font-light leading-snug">&ldquo;Cada protocolo carrega minha assinatura.&rdquo;</p>
              <span className="text-xs font-medium uppercase tracking-[0.3em] text-white/80">Dra. Luh Moura</span>
            </div>
          </div>

          {/* Chamada final */}
          <div className="md:col-span-3 lg:col-span-4 relative glass-card rounded-[1.5rem] sm:rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between group overflow-hidden sda-reveal">
            <Image src="/images/cta-banner.webp" alt="" fill sizes="(min-width: 1024px) 1100px, 100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#FBF6F4]/95 via-[#FBF6F4]/88 to-[#FBF6F4]/40 dark:from-[#1E1719]/92 dark:via-[#1E1719]/80 dark:to-[#1E1719]/30" />
            <div className="relative z-10 flex flex-col items-center md:items-start gap-5 p-7 sm:p-12 text-center md:text-left">
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
                Manifeste o <span className="italic">seu melhor.</span>
              </h2>
              <p className="text-muted font-light max-w-sm">Estamos prontos para desenhar seu novo capítulo. Agende sua avaliação VIP hoje mesmo.</p>
              <a href={AGENDAR_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ block: true })}>
                Agendar pelo WhatsApp
                <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </a>
            </div>
            <div className="relative z-10 mr-12 hidden md:block">
              <div className="h-40 w-40 rounded-full bg-primary/20 blur-3xl transition-transform duration-1000 group-hover:scale-150" />
              <div className="absolute inset-0 flex items-center justify-center">
                <Sparkles className="h-16 w-16 text-primary-ink opacity-40 animate-spin-slow" />
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Rodapé */}
      <footer className="border-t border-border bg-card/80 backdrop-blur-xl pt-16 sm:pt-24 pb-10">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 grid gap-12 md:grid-cols-4 md:gap-16">
          <div className="md:col-span-2 space-y-6">
            <Logo variant="vertical" className="h-[120px]" />
            <p className="text-sm text-muted font-light max-w-md leading-relaxed">Excelência técnica e sensibilidade artística para o seu bem-estar.</p>
            <div className="flex gap-3">
              <a
                href="https://instagram.com/dra.luhmoura"
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-muted hover:text-primary-ink hover:border-primary transition-colors"
                aria-label="Seguir no Instagram"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href={AGENDAR_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="h-11 w-11 rounded-full border border-border flex items-center justify-center text-muted hover:text-primary-ink hover:border-primary transition-colors"
                aria-label="Falar no WhatsApp"
              >
                <MessageConnection className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="eyebrow">Navegação</h3>
            <ul>
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="flex min-h-11 items-center text-xs font-medium uppercase tracking-[0.16em] text-muted hover:text-foreground transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h3 className="eyebrow">Contato</h3>
            <div className="space-y-1 text-sm">
              <p className="font-medium">Belo Horizonte, MG</p>
              <p className="text-muted font-light">Atendimento por agendamento</p>
              <a href="tel:+5531985537919" className="flex min-h-11 items-center font-medium hover:text-primary-ink transition-colors">(31) 98553-7919</a>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-5 sm:px-8 pt-10 mt-12 text-center border-t border-border">
          <p className="text-xs font-medium uppercase tracking-[0.24em] text-muted">© 2026 Luh Moura Estética Avançada</p>
          <div className="mt-4">
            <x-selo className="text-xs text-muted">
              <a href="https://wa.me/5531935027635" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>Desenvolvido por X Soluções Digitais</a>
            </x-selo>
            <SeloScript />
          </div>
        </div>
      </footer>
    </div>
  );
}

function MessageConnection(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
    </svg>
  );
}

function ChevronRight(props: SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 18 6-6-6-6" />
    </svg>
  );
}
