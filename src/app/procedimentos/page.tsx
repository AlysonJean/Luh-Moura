import type { Metadata } from "next";
import Image from "next/image";
import { Sparkles, Zap, Shield, ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Procedimentos | Luh Moura Estética Avançada",
  description: "Conheça os protocolos exclusivos de harmonização facial, body sculpt e longevidade da Dra. Luh Moura.",
  openGraph: { title: "Procedimentos | Luh Moura Estética Avançada", description: "Conheça os protocolos exclusivos de harmonização facial, body sculpt e longevidade da Dra. Luh Moura." }
};

const whatsappHref = (topic: string) =>
  `https://wa.me/5531985537919?text=${encodeURIComponent(`Olá! Gostaria de saber mais sobre ${topic}.`)}`;

export default function Procedimentos() {
  const categories = [
    {
      title: "Facial Heritage",
      description: "Esculpir contornos, restaurar volumes e devolver a luminosidade natural com precisão cirúrgica.",
      icon: <Sparkles className="h-6 w-6 text-primary-ink" />,
      image: "/images/facial-heritage.webp",
      items: ["Harmonização Facial", "Bioestimuladores", "Botox Advanced", "Ultraformer MPT"]
    },
    {
      title: "Body Sculpt",
      description: "Tecnologia de ponta para redesenhar a silhueta e tratar a flacidez com protocolos exclusivos.",
      icon: <Zap className="h-6 w-6 text-primary-ink" />,
      image: "/images/body-sculpt.webp",
      items: ["Lipo Sem Cortes", "Protocolo Scizer", "Morpheus8 Body", "Bioestimulo Corporal"]
    },
    {
      title: "Longevity & Care",
      description: "Tratamentos regenerativos que atuam na saúde celular para resultados que transcendem o tempo.",
      icon: <Shield className="h-6 w-6 text-primary-ink" />,
      image: "/images/longevity-care.webp",
      items: ["PDRN Infusion", "Exossomos de Elite", "Skinbooster Platinum", "Microagulhamento VIP"]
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

      <MarketingNav label="Menu de Excelência" ctaHref="/login" ctaLabel="Portal" />

      <main className="container mx-auto px-6 pt-28 sm:pt-36 md:pt-48">
        <header className="max-w-3xl mb-24 sda-reveal">
          <div className="inline-flex items-center gap-2 mb-6 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
             <div className="h-1 w-8 bg-primary" />
             Catálogo de Transformação
          </div>
          <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05] text-foreground mb-8">
            Nossos <br />
            <span className="text-gradient-rose italic">Procedimentos.</span>
          </h1>
          <p className="text-lg sm:text-xl text-muted font-light leading-relaxed">
            Curadoria rigorosa de tecnologias aliada a uma visão artística para resultados que respeitam sua identidade.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sda-reveal">
          {categories.map((cat, i) => (
            <div key={i} className="glass-card rounded-[3rem] overflow-hidden flex flex-col hover:translate-y-[-10px] transition-transform duration-700 bg-card/80 border-primary/5">
              <div className="relative aspect-[4/3]">
                <Image src={cat.image} alt={cat.title} fill sizes="(min-width: 768px) 33vw, 100vw" className="object-cover" />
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
                          <span className="text-xs font-medium uppercase tracking-widest text-foreground/80 group-hover:text-primary-ink transition-colors">{item}</span>
                          <ChevronRight className="h-4 w-4 shrink-0 text-primary-ink opacity-70 transition-all sm:opacity-0 sm:-translate-x-2 sm:group-hover:opacity-100 sm:group-hover:translate-x-0" />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                  href={whatsappHref(`os protocolos de ${cat.title}`)}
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

        {/* Feature Highlight */}
        <div className="mt-32 glass-card rounded-[4rem] p-8 sm:p-12 md:p-20 overflow-hidden relative sda-reveal">
           <div className="relative z-10 grid md:grid-cols-2 gap-12 items-center">
              <div className="space-y-8">
                 <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Personalização <br /><span className="text-gradient-rose italic">Algorítmica.</span></h2>
                 <p className="text-muted font-light leading-relaxed">Cada diagnóstico começa com uma análise digital profunda da sua pele, permitindo que criemos protocolos matematicamente precisos para suas necessidades únicas.</p>
                 <div className="flex gap-6">
                    <div className="flex flex-col">
                       <span className="text-4xl font-medium text-primary-ink italic tracking-tighter">100%</span>
                       <span className="text-xs font-medium uppercase tracking-widest text-muted">Personalizado</span>
                    </div>
                    <div className="flex flex-col">
                       <span className="text-4xl font-medium text-primary-ink italic tracking-tighter">零</span>
                       <span className="text-xs font-medium uppercase tracking-widest text-muted">Fórmula Pronta</span>
                    </div>
                 </div>
              </div>
              <div className="relative">
                 <div className="h-64 w-64 rounded-full bg-primary/20 blur-[100px] absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-pulse" />
                 <div className="relative h-80 w-full rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/20">
                    <Image src="/images/algorithmic-personalization.webp" alt="Mapeamento digital de pele" fill sizes="(min-width: 768px) 480px, 100vw" className="object-cover" />
                 </div>
              </div>
           </div>
        </div>
      </main>
    </div>
  );
}
