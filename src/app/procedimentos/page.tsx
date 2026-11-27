import type { Metadata } from "next";
import Image from "next/image";
import { Sparkles, Zap, ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { clinicWhatsappUrl } from "@/lib/clinic";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = pageMetadata({
  title: "Procedimentos estéticos em Belo Horizonte | Luh Moura",
  description: "Ultrassom microfocado, ultrassom macrofocado e criolipólise, inclusive em casa, em Belo Horizonte. Indicação definida na avaliação individual.",
  path: "/procedimentos",
});

const whatsappHref = (topic: string) => clinicWhatsappUrl(`Olá! Gostaria de saber mais sobre ${topic}.`);

export default function Procedimentos() {
  // Só o cardápio liberado para divulgação: procedimentos não invasivos, pelo nome técnico, sem marca de aparelho.
  // Antes de incluir um item, confirme com a responsável técnica.
  const categories = [
    {
      title: "Facial",
      topic: "os procedimentos faciais",
      description: "Tecnologia não invasiva que pode auxiliar no tratamento da flacidez e no contorno do rosto, com resposta que varia de pessoa para pessoa. A indicação é definida na avaliação.",
      icon: <Sparkles className="h-6 w-6 text-primary-ink" />,
      image: "/images/facial-heritage.webp",
      items: ["Ultrassom microfocado"]
    },
    {
      title: "Corporal",
      topic: "os procedimentos corporais",
      description: "Tecnologias não invasivas para o corpo, como a criolipólise, que pode contribuir para a redução da gordura localizada. A indicação de cada uma é definida na avaliação.",
      icon: <Zap className="h-6 w-6 text-primary-ink" />,
      image: "/images/body-sculpt.webp",
      items: ["Criolipólise", "Criolipólise em casa", "Ultrassom macrofocado", "Ultracavitação", "Ondas de choque", "LED"]
    }
  ];

  const evaluationSteps = [
    { title: "Anamnese", text: "Histórico de saúde, hábitos, medicamentos em uso e o que você espera do tratamento." },
    { title: "Avaliação presencial", text: "Análise da região a ser tratada e das possíveis contraindicações." },
    { title: "Indicação individual", text: "O plano é definido para o seu caso, e o resultado varia de pessoa para pessoa." }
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

      <MarketingNav label="Procedimentos" ctaHref="/login" ctaLabel="Portal" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <header className="max-w-3xl mb-24 sda-reveal">
          <div className="inline-flex items-center gap-2 mb-6 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
             <div className="h-1 w-8 bg-primary" />
             Facial e corporal
          </div>
          <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05] text-foreground mb-8">
            Nossos <br />
            <span className="text-gradient-rose italic">Procedimentos.</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted font-light leading-relaxed">
            Tratamentos estéticos não invasivos para o rosto e o corpo. A indicação de cada um depende da avaliação individual.
          </p>
        </header>

        {/* items-start: cada cartão fica com a própria altura, sem vão no Facial, que tem um item só */}
        <div className="grid grid-cols-1 md:grid-cols-2 items-start gap-8 sda-reveal">
          {categories.map((cat, i) => (
            <div key={i} className="glass-card rounded-[3rem] overflow-hidden flex flex-col hover:translate-y-[-10px] transition-transform duration-700 bg-card/80 border-primary/5">
              <div className="relative aspect-[4/3]">
                <Image src={cat.image} alt="" fill sizes="(min-width: 768px) 50vw, 100vw" className="object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-black/0 to-transparent" />
                <div className="absolute top-6 left-6 h-14 w-14 rounded-2xl bg-card/90 backdrop-blur flex items-center justify-center shadow-lg">
                  {cat.icon}
                </div>
              </div>
              <div className="p-10 flex flex-col space-y-8 flex-1">
                <div>
                  <h3 className="font-serif text-3xl font-medium mb-4">{cat.title}</h3>
                  <p className="text-muted text-sm font-light leading-relaxed mb-8">{cat.description}</p>
                  <div className="h-px w-full bg-gradient-to-r from-primary/30 to-transparent mb-8" />
                  <ul>
                    {cat.items.map((item, j) => (
                      <li key={j}>
                        <a
                          href={whatsappHref(item)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex min-h-11 items-center justify-between gap-3 border-b border-border/60 group cursor-pointer"
                        >
                          <span className="text-xs font-medium uppercase tracking-widest text-foreground group-hover:text-primary-ink transition-colors">{item}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-primary-ink opacity-70 transition-all sm:opacity-0 sm:-translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={whatsappHref(cat.topic)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ variant: "outline", className: "mt-auto w-full" })}
                >
                  Consultar Detalhes
                </a>
              </div>
            </div>
          ))}
        </div>

        {/* Avaliação individual: o que acontece de fato antes de qualquer indicação */}
        <div className="mt-32 glass-card rounded-[4rem] p-8 sm:p-12 md:p-20 overflow-hidden relative sda-reveal">
           <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                 <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Tudo começa pela <br /><span className="text-gradient-rose italic">avaliação.</span></h2>
                 <p className="text-muted font-light leading-relaxed">Antes de qualquer procedimento, fazemos uma avaliação individual e presencial, com anamnese. É ela que define o que é indicado para você.</p>
                 <ul className="space-y-5">
                    {evaluationSteps.map((step) => (
                       <li key={step.title} className="flex gap-4">
                          <span aria-hidden="true" className="mt-2 h-px w-6 shrink-0 bg-primary" />
                          <div>
                             <p className="text-xs font-medium uppercase tracking-widest text-primary-ink">{step.title}</p>
                             <p className="mt-1 text-sm font-light leading-relaxed text-muted">{step.text}</p>
                          </div>
                       </li>
                    ))}
                 </ul>
              </div>
              <div className="relative">
                 <div className="h-64 w-64 rounded-full bg-primary/20 blur-[100px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                 <div className="relative h-80 w-full rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/20">
                    <Image src="/images/dra-assinatura.webp" alt="Dra. Luh Moura" fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover object-top" />
                 </div>
              </div>
           </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
