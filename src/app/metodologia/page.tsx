import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Award, Sun, Wind, Gem, ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Metodologia | Luh Moura Estética Avançada",
  description: "Conheça os pilares da metodologia da Dra. Luh Moura: bioestética de precisão, curadoria de ativos e cuidado humanizado.",
  openGraph: { title: "Metodologia | Luh Moura Estética Avançada", description: "Conheça os pilares da metodologia da Dra. Luh Moura: bioestética de precisão, curadoria de ativos e cuidado humanizado." }
};

export default function Metodologia() {
  const pillars = [
    {
      title: "Bioestética de Precisão",
      description: "Unimos o conhecimento profundo da anatomia à sensibilidade artística para resultados que não parecem 'feitos', mas sim revelados.",
      icon: <Gem className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Curadoria de Ativos",
      description: "Cada substância utilizada em nossos protocolos passa por um processo rigoroso de seleção, priorizando pureza e regeneração celular.",
      icon: <Wind className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Jornada Atemporal",
      description: "Nosso foco não é a correção momentânea, mas o planejamento do seu envelhecimento com dignidade, vitalidade e viço.",
      icon: <Sun className="h-6 w-6 text-primary-ink" />
    }
  ];

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg pb-24">
      {/* 2026 Grainy Texture Filter */}
      <svg className="hidden">
        <filter id="noiseFilter">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="3" stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
      </svg>

      <MarketingNav label="Essência Signature" ctaHref="/portal" ctaLabel="Acesso VIP" />

      <main className="container mx-auto px-6 pt-28 sm:pt-36 md:pt-48">
        <div className="max-w-6xl mx-auto space-y-32">

          {/* Hero Section */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            <div className="text-center lg:text-left space-y-10">
              <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-card px-6 py-2.5 text-xs font-medium uppercase tracking-[0.3em] text-primary-ink shadow-sm">
                  O Manifesto Luh Moura
              </div>
              <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] text-foreground">
                Ciência com <br />
                <span className="text-gradient-rose italic">Alma Artistica.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted font-light leading-relaxed max-w-2xl mx-auto lg:mx-0">
                Acreditamos que a verdadeira beleza não é uma construção, mas uma herança protegida e aprimorada com o que há de mais avançado na biomedicina mundial.
              </p>
            </div>
            <div className="relative aspect-[3/4] max-w-md w-full mx-auto rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/10">
              <Image src="/images/dra-metodologia.webp" alt="Dra. Luh Moura" fill sizes="(min-width: 1024px) 480px, 100vw" className="object-cover" priority />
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
                   <p className="text-muted text-sm leading-relaxed font-light opacity-80">{pillar.description}</p>
                </div>
             ))}
          </section>

          {/* Core Philosophy Section */}
          <section className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-24 relative overflow-hidden sda-reveal">
             <div className="relative z-10 flex flex-col md:flex-row gap-16 items-center">
                <div className="flex-1 space-y-8">
                   <Award className="h-12 w-12 text-primary-ink" />
                   <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">O Selo de <br /><span className="text-gradient-rose italic">Excelência LM.</span></h2>
                   <p className="text-muted font-light leading-relaxed text-lg">
                      Cada protocolo desenvolvido pela Dra. Luh Moura carrega um selo de compromisso absoluto. Não aceitamos nada menos que a perfeição técnica, protegida pelo mais alto padrão de segurança biológica e ética profissional.
                   </p>
                   <ul className="space-y-4 pt-4">
                      {["Rastreabilidade de Ativos", "Certificação de Protocolos Luxo", "Controle de Resultados 4k"].map((t, idx) => (
                         <li key={idx} className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-foreground/70">
                            <div className="h-1 w-4 bg-primary rounded-full" />
                            {t}
                         </li>
                      ))}
                   </ul>
                </div>
                <div className="flex-1 flex justify-center">
                   <div className="relative h-72 w-72 md:h-80 md:w-80 rounded-full overflow-hidden border-[6px] border-card shadow-2xl shadow-primary/20">
                      <Image src="/images/seal-excellence.webp" alt="Selo de Excelência LM" fill sizes="320px" className="object-cover" />
                   </div>
                </div>
             </div>
          </section>

          {/* Call To Action */}
          <section className="text-center pb-24 sda-reveal">
             <h3 className="font-serif text-4xl font-medium mb-10">Dê o primeiro passo para sua melhor versão.</h3>
             <Link href="/contato" className={buttonClass({ size: "lg", block: true })}>
                Agendar Minha Consultoria VIP
                <ChevronRight className="h-5 w-5" />
             </Link>
          </section>

        </div>
      </main>
    </div>
  );
}
