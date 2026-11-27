import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { CalendarCheck, ChevronRight, ClipboardCheck, ClipboardList, Waves } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Avaliação estética e plano individual em BH | Luh Moura",
  description: "Como funciona o atendimento com a Dra. Luh Moura, biomédica: avaliação com anamnese, plano individual e registro da evolução.",
  path: "/metodologia",
});

export default function Metodologia() {
  const pillars = [
    {
      title: "Avaliação Individual",
      description: "Tudo começa por uma conversa presencial e uma anamnese. Entendemos seu histórico, seus objetivos e o que pode ser indicado para o seu caso.",
      icon: <ClipboardList className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Técnica e Tecnologia",
      description: "Trabalhamos com procedimentos injetáveis e com tecnologias como ultrassom microfocado e criolipólise. Cada um só é indicado quando faz sentido para você, depois da avaliação.",
      icon: <Waves className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Acompanhamento Próximo",
      description: "Registramos cada sessão e acompanhamos a sua evolução, ajustando o plano quando necessário. O resultado varia de pessoa para pessoa.",
      icon: <CalendarCheck className="h-6 w-6 text-primary-ink" />
    }
  ];

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      {/* 2026 Grainy Texture Filter */}
      <svg className="hidden">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>

      <MarketingNav label="Nossa Metodologia" ctaHref="/portal" ctaLabel="Meu portal" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <div className="max-w-6xl mx-auto space-y-32">

          {/* Hero Section */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            <div className="text-center lg:text-left space-y-10">
              <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-card px-6 py-2.5 text-xs font-medium uppercase tracking-[0.3em] text-primary-ink shadow-sm">
                  O Manifesto Luh Moura
              </div>
              <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] text-foreground">
                Ciência com <br />
                <span className="text-gradient-rose italic">Alma Artística.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted font-light leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Acreditamos que cada pessoa tem uma beleza própria. Por isso, cada plano nasce de uma avaliação individual e respeita a sua história, o seu tempo e a sua naturalidade.
              </p>
            </div>
            <div className="relative aspect-[3/4] max-w-md w-full mx-auto rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/10">
              {/* Foto real com o fundo da marca: claro no tema claro, noir no escuro (como na home) */}
              <Image src="/images/dra-home-4x5.webp" alt="Dra. Luh Moura, biomédica" fill sizes="(min-width: 496px) 448px, calc(100vw - 48px)" className="object-cover object-top dark:hidden" priority />
              <Image src="/images/dra-home-noir-4x5.webp" alt="Dra. Luh Moura, biomédica" fill sizes="(min-width: 496px) 448px, calc(100vw - 48px)" className="hidden object-cover object-top dark:block" />
            </div>
          </section>

          {/* The Pillars */}
          <section className="grid md:grid-cols-3 gap-12 sda-reveal">
             {pillars.map((pillar, i) => (
                <div key={i} className="space-y-6 group">
                   <div className="h-16 w-16 rounded-2xl bg-card flex items-center justify-center shadow-xl shadow-primary/5 group-hover:scale-110 transition-transform bg-texture">
                      {pillar.icon}
                   </div>
                   <h3 className="font-serif text-2xl font-medium">{pillar.title}</h3>
                   <p className="text-muted text-sm leading-relaxed font-light">{pillar.description}</p>
                </div>
             ))}
          </section>

          {/* Compromissos */}
          <section className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-24 relative overflow-hidden sda-reveal">
             <div className="relative z-10 flex flex-col md:flex-row gap-16 items-center">
                <div className="flex-1 space-y-8">
                   <ClipboardCheck className="h-12 w-12 text-primary-ink" />
                   <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Nossos <br /><span className="text-gradient-rose italic">compromissos.</span></h2>
                   <p className="text-muted font-light leading-relaxed text-lg">
                      Cada atendimento segue o mesmo cuidado, da anamnese na primeira conversa ao acompanhamento depois das sessões. Na prática, isso quer dizer:
                   </p>
                   <ul className="space-y-4 pt-4">
                      {["Avaliação individual", "Contraindicações explicadas", "Normas de biossegurança", "Registro da evolução"].map((t, idx) => (
                         <li key={idx} className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                            <div className="h-1 w-4 bg-primary rounded-full" />
                            {t}
                         </li>
                      ))}
                   </ul>
                </div>
                <div className="flex-1 flex justify-center">
                   <div className="relative h-72 w-72 md:h-80 md:w-80 rounded-full overflow-hidden border-[6px] border-card shadow-2xl shadow-primary/20">
                      <Image src="/images/pv-infinito-1x1.webp" alt="" fill sizes="(min-width: 768px) 320px, 288px" className="object-cover" />
                   </div>
                </div>
             </div>
          </section>

          {/* Call To Action */}
          <section className="text-center sda-reveal">
             <h3 className="font-serif text-4xl font-medium mb-10">O primeiro passo é uma avaliação individual.</h3>
             <Link href="/contato" className={buttonClass({ size: "lg", block: true })}>
                Agendar minha avaliação
                <ChevronRight className="h-5 w-5" />
             </Link>
          </section>

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
