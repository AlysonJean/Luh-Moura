import type { Metadata } from "next";
import Image from "next/image";
import { MessageSquare, Phone, MapPin, Instagram, ChevronRight } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { LogoMark } from "@/components/logo";
import { pageMetadata } from "@/lib/seo";
import { CLINIC, CLINIC_ADDRESS_LINE, CLINIC_MAPS_URL, clinicWhatsappUrl } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Contato e agendamento em Belo Horizonte | Luh Moura",
  description: "Fale com a equipe da Dra. Luh Moura pelo WhatsApp ou telefone e agende sua avaliação em Belo Horizonte.",
  path: "/contato",
});

/** Mensagem genérica: nada de dado de saúde no texto pré-preenchido do WhatsApp. */
const WHATSAPP_URL = clinicWhatsappUrl("Olá! Gostaria de agendar uma avaliação.");

export default function Contato() {
  const contactMethods = [
    {
      label: "WhatsApp",
      value: CLINIC.phoneDisplay,
      description: "Agendamento e dúvidas sobre os procedimentos.",
      icon: <MessageSquare className="h-6 w-6 text-primary-ink" />,
      link: WHATSAPP_URL,
      external: true,
      color: "bg-[#25D366]/10"
    },
    {
      label: "Telefone",
      value: CLINIC.phoneDisplay,
      description: "Ligações no horário de atendimento.",
      icon: <Phone className="h-6 w-6 text-primary-ink" />,
      link: `tel:${CLINIC.phoneE164}`,
      external: false,
      color: "bg-primary/10"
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

      <MarketingNav label="Contato" ctaHref="/login" ctaLabel="Portal" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-24 items-start">
           
           <div className="space-y-16 sda-reveal">
              <header className="space-y-8">
                 <div className="inline-flex py-2 px-4 rounded-full border border-primary/20 bg-card text-xs font-medium uppercase tracking-widest text-primary-ink">
                    Contato
                 </div>
                 <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] text-foreground">
                    Agende sua <br />
                    <span className="text-gradient-rose italic">avaliação.</span>
                 </h1>
                 <p className="text-lg sm:text-xl text-muted font-light leading-relaxed max-w-md">
                    Fale com a nossa equipe pelo canal de sua preferência. Na avaliação presencial, com anamnese, entendemos o seu caso e indicamos o que é adequado para você.
                 </p>
              </header>

              {/* Retrato em duas versões, cada uma já no formato do contêiner (nada é cortado): quadrada no celular, 4:3 a partir de sm.
                  Sem priority de propósito: com carregamento lento, o navegador baixa só a versão visível (a outra fica em display: none). */}
              <div className="relative rounded-[3rem] overflow-hidden aspect-square sm:aspect-[4/3] shadow-xl shadow-primary/10">
                 <Image src="/images/dra-contato-1x1.webp" alt="Dra. Luh Moura, biomédica" fill sizes="100vw" className="object-cover sm:hidden" />
                 <Image src="/images/dra-contato-4x3.webp" alt="Dra. Luh Moura, biomédica" fill sizes="(min-width: 1024px) 50vw, 100vw" className="hidden object-cover sm:block" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
                 <div className="absolute bottom-8 left-8">
                    <p className="text-white font-medium text-xl tracking-tight">Dra. Luh Moura</p>
                    <p className="text-white text-xs font-medium uppercase tracking-[0.3em]">Biomédica e fundadora</p>
                 </div>
              </div>

              <div className="space-y-6">
                 {contactMethods.map((method) => (
                    <a key={method.label} href={method.link} target={method.external ? "_blank" : undefined} rel={method.external ? "noopener noreferrer" : undefined} className="glass-card flex items-center gap-4 sm:gap-8 p-5 sm:p-8 rounded-[2rem] sm:rounded-[2.5rem] border-primary/5 hover:border-primary/20 hover:scale-[1.02] transition-all group">
                       <div className={`h-12 w-12 sm:h-16 sm:w-16 rounded-2xl ${method.color} flex items-center justify-center shrink-0`}>
                          {method.icon}
                       </div>
                       <div className="flex-1 space-y-1 min-w-0">
                          <span className="text-xs font-medium uppercase tracking-[0.2em] text-primary-ink">{method.label}</span>
                          <h3 className="text-lg sm:text-2xl font-medium tracking-tight break-words group-hover:text-primary-ink transition-colors">{method.value}</h3>
                          <p className="text-muted text-xs font-light leading-relaxed">{method.description}</p>
                       </div>
                       <ChevronRight className="hidden sm:block h-5 w-5 text-primary-ink opacity-0 group-hover:opacity-100 transition-all" />
                    </a>
                 ))}
              </div>
           </div>

           <div className="space-y-12 sda-reveal">
              {/* Cartão no fluxo, preso à base. overflow-clip (e não hidden) mantém o mínimo automático do aspect-square: se o texto crescer
                  (tela estreita, fonte ampliada), o quadrado cresce em vez de cortar o conteúdo. */}
              {/* Superfície da marca, sem foto de ambiente: uma sala ilustrativa ao lado do endereço passaria por foto da clínica (CDC, art. 37). */}
              <div className="relative flex min-h-[22rem] flex-col justify-between gap-8 overflow-clip rounded-[4rem] bg-[var(--lm-vinho)] p-6 sm:aspect-square sm:min-h-auto sm:p-10 dark:[background-image:radial-gradient(120%_90%_at_70%_0%,#4A2D33_0%,var(--lm-vinho)_65%)] dark:ring-1 dark:ring-primary/25">
                 <div
                   aria-hidden="true"
                   className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(251,246,244,0.16)_1px,transparent_1.6px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_70%_15%,black,transparent_70%)]"
                 />
                 {/* Monograma no fluxo (não absoluto): nunca fica por baixo do cartão, mesmo com texto maior */}
                 <div aria-hidden="true" className="relative self-end pr-2 pt-2 sm:pr-4 sm:pt-4">
                    <LogoMark onDark className="h-16 sm:h-24" />
                 </div>
                 {/* Cartão quase opaco: o vidro a 72% sobre o Vinho ficava cinza e derrubava o contraste do texto */}
                 <div className="relative space-y-4 rounded-3xl border border-white/40 bg-card/95 p-6 shadow-[0_8px_32px_0_rgba(0,0,0,0.18)] backdrop-blur-xl sm:p-8 dark:border-white/10 dark:bg-[var(--lm-noir)]/85">
                    <div className="flex items-center gap-2">
                       <MapPin className="h-5 w-5 text-primary-ink" />
                       <h4 className="text-xl font-medium tracking-tighter">Belo Horizonte, MG</h4>
                    </div>
                    <p className="text-xs text-muted font-light leading-relaxed">
                       Atendimento com hora marcada, na clínica do Jardim Montanhês. Alguns procedimentos, como a criolipólise, também podem ser feitos na sua casa.
                    </p>
                    <a href={CLINIC_MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-center text-sm font-medium leading-snug text-foreground underline decoration-primary underline-offset-4 transition-colors hover:text-primary-ink">
                       {CLINIC_ADDRESS_LINE}
                       <span className="sr-only"> (abre o Google Maps)</span>
                    </a>
                 </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 p-8 sm:p-10 glass-card rounded-[3rem] border-primary/5">
                 <div className="space-y-4">
                    <h4 className="text-xs font-medium uppercase tracking-widest text-primary-ink">Redes sociais</h4>
                    <div className="flex gap-6">
                       <a href={CLINIC.instagramUrl} target="_blank" rel="noopener noreferrer" aria-label={`Instagram ${CLINIC.instagramHandle}`} className="h-12 w-12 rounded-full bg-foreground flex items-center justify-center text-background hover:bg-primary transition-colors">
                          <Instagram className="h-5 w-5" />
                       </a>
                       <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer" aria-label="Falar com a clínica no WhatsApp" className="h-12 w-12 rounded-full bg-primary flex items-center justify-center text-primary-foreground hover:bg-primary-ink transition-colors">
                          <MessageSquare className="h-5 w-5" />
                       </a>
                    </div>
                 </div>
                 <div className="space-y-2 text-left sm:text-right">
                    <h4 className="text-xs font-medium uppercase tracking-widest text-muted">Horário de atendimento</h4>
                    <ul className="space-y-1 text-sm">
                       {CLINIC.hours.map((h) => (
                          <li key={h.label}>
                             <span className="font-medium text-foreground">{h.label}:</span> <span className="text-muted">{h.value}</span>
                          </li>
                       ))}
                       <li className="font-medium text-primary-ink">Com hora marcada</li>
                    </ul>
                 </div>
              </div>
           </div>

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
