import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Cpu, Check, ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { NoiseFilter } from "@/components/noise-filter";
import { ACCESS_LINK_TTL_HOURS } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Tecnologias estéticas em BH | Luh Moura",
  description: "Ultrassom microfocado para o rosto e ultrassom macrofocado para o corpo, em Belo Horizonte. Indicação após avaliação individual.",
  path: "/tecnologia",
});

export default function Tecnologia() {
  // Nome técnico, sem marca de aparelho e sem foto do equipamento. As imagens são só decorativas (alt vazio).
  const assets = [
    {
      name: "Ultrassom microfocado",
      category: "Flacidez e contorno",
      description: "O ultrassom é concentrado em pontos das camadas mais profundas da pele e pode estimular a produção de colágeno. Também pode auxiliar no tratamento da flacidez e no contorno do rosto, com resposta gradual, que varia de pessoa para pessoa.",
      tag: "Facial",
      image: "/images/pv-microfocado-5x4.webp"
    },
    {
      name: "Ultrassom macrofocado",
      category: "Gordura localizada",
      description: "O ultrassom é concentrado nas camadas mais profundas, onde se acumula a gordura localizada, e pode auxiliar no tratamento dessa gordura. A resposta varia de pessoa para pessoa.",
      tag: "Corporal",
      image: "/images/pv-macrofocado-5x4.webp"
    }
  ];

  const facts = ["Indicação após avaliação", "Resposta varia de pessoa para pessoa"];

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      <NoiseFilter />

      <MarketingNav label="Tecnologia" ctaHref="/contato" ctaLabel="Agendar" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <header className="max-w-3xl mb-32 md:mb-16 sda-reveal">
           <div className="inline-flex items-center gap-2 mb-6 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
              <Cpu className="h-4 w-4" />
              Ultrassom focado
           </div>
           <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05] text-foreground mb-10">
              Tecnologia com <br />
              <span className="text-gradient-rose italic">critério.</span>
           </h1>
           <p className="text-lg sm:text-xl text-muted-foreground font-light leading-relaxed">
              Trabalhamos com dois tipos de ultrassom focado: o microfocado, para o rosto, e o macrofocado, para o corpo. Nenhum deles é indicado sem avaliação individual, e os resultados variam de pessoa para pessoa.
           </p>
        </header>

        {/* Ilustração decorativa, só a partir de md. Sem priority de propósito: o preload baixaria a imagem também no celular, onde ela fica oculta */}
        <div className="relative mb-32 hidden aspect-[21/9] overflow-hidden rounded-[3rem] border border-primary/5 shadow-xl shadow-primary/5 md:block sda-reveal">
           <Image src="/images/pv-atlas-21x9.webp" alt="" fill sizes="(min-width: 1536px) 1488px, (min-width: 1280px) 1200px, 100vw" className="object-cover" />
        </div>

        <section className="space-y-12">
           {assets.map((asset, i) => (
              <div key={i} className="glass-card rounded-[4rem] p-10 md:p-16 flex flex-col md:flex-row items-center gap-16 sda-reveal hover:border-primary/20 transition-colors group">
                 <div className="flex-1 space-y-8">
                    <div className="inline-flex px-4 py-2 rounded-full bg-primary/10 text-primary-ink text-xs font-medium uppercase tracking-widest">
                       {asset.tag}
                    </div>
                    <h2 className="font-serif text-4xl sm:text-5xl font-light">{asset.name}</h2>
                    <p className="text-lg font-light text-muted-foreground leading-relaxed">{asset.description}</p>
                    <ul className="flex flex-wrap items-center gap-x-8 gap-y-3 pt-4">
                       {facts.map((fact) => (
                          <li key={fact} className="flex items-center gap-2 text-xs font-medium text-foreground">
                             <Check className="h-4 w-4 text-primary-ink" />
                             {fact}
                          </li>
                       ))}
                    </ul>
                 </div>
                 <div className="flex-1 flex justify-center w-full">
                    <div className="relative aspect-[5/4] w-full md:w-80 rounded-[3rem] overflow-hidden border border-primary/5 shadow-xl shadow-primary/5 group-hover:scale-[1.02] transition-transform duration-700">
                       <Image src={asset.image} alt="" fill sizes="(min-width: 768px) 320px, calc(100vw - 8rem)" className="object-cover" />
                       <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/0 to-transparent" />
                       {/* O rótulo cai sobre o chão escuro da ilustração. No celular o espaçamento é o do .eyebrow (0,32em), para caber numa linha a partir de 340px */}
                       <div className="absolute bottom-8 left-0 right-0 text-center">
                          <span className="text-xs font-medium uppercase tracking-[0.32em] sm:tracking-[0.4em] text-white mb-4 block">{asset.category}</span>
                          <div className="h-px w-12 bg-primary mx-auto" />
                       </div>
                    </div>
                 </div>
              </div>
           ))}
        </section>

        {/* Portal de Evolução: descreve só o que o portal mostra hoje. No celular continua só o texto centralizado; a partir de md entra a ilustração (decorativa) ao lado */}
        <section className="mt-40 sda-reveal md:grid md:grid-cols-2 md:items-center md:gap-16">
           <div className="relative hidden aspect-[3/2] overflow-hidden rounded-[3rem] border border-primary/5 shadow-xl shadow-primary/5 md:block">
              <Image src="/images/pv-portal-3x2.webp" alt="" fill sizes="(min-width: 1536px) 712px, (min-width: 768px) 45vw, 100vw" className="object-cover" />
           </div>
           <div className="text-center space-y-12 md:text-left">
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1] max-w-2xl mx-auto md:mx-0">Acompanhe seu tratamento pelo celular.</h2>
              <p className="text-muted-foreground font-light leading-relaxed max-w-xl mx-auto md:mx-0">No Portal de Evolução, você confere seus tratamentos e quantas sessões já foram feitas. O acesso é individual, por um link de uso único que a clínica envia pelo WhatsApp e que vale por {ACCESS_LINK_TTL_HOURS}&nbsp;horas.</p>
              <Link href="/login" className="group inline-flex min-h-11 items-center gap-3 text-primary-ink font-medium uppercase text-xs tracking-widest">
                 Acessar o portal <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-2" />
              </Link>
           </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
