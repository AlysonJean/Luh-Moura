import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { GraduationCap, HeartHandshake, ShieldCheck, Sparkles, ChevronRight, MapPin } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { NoiseFilter } from "@/components/noise-filter";
import { LogoMark } from "@/components/logo";
import { buttonClass } from "@/lib/ui";
import { CLINIC } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Dra. Luh Moura, biomédica em Belo Horizonte",
  description: "Conheça a Dra. Luh Moura, biomédica, e a clínica de estética avançada em Belo Horizonte: trajetória, valores e o cuidado em cada atendimento.",
  path: "/quem-somos",
});

export default function QuemSomos() {
  const values = [
    {
      title: "Ética & Transparência",
      description: "Avaliações honestas, expectativas realistas e indicações que priorizam sempre o seu bem-estar — nunca o procedimento pelo procedimento.",
      icon: <ShieldCheck className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Cuidado Humanizado",
      description: "Cada jornada é acompanhada de perto, com escuta atenta e acolhimento em todas as etapas — da avaliação ao pós-tratamento.",
      icon: <HeartHandshake className="h-6 w-6 text-primary-ink" />
    },
    {
      title: "Atualização Contínua",
      description: "Estudo e atualização constantes em estética, para indicar cada tecnologia com critério e responsabilidade.",
      icon: <GraduationCap className="h-6 w-6 text-primary-ink" />
    }
  ];

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      <NoiseFilter />

      <MarketingNav label="Nossa História" ctaHref="/contato" ctaLabel="Agendar" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <div className="max-w-6xl mx-auto space-y-32">

          {/* Hero */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            <div className="order-2 lg:order-1 relative aspect-[3/4] max-w-md w-full mx-auto rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/10">
              {/* Foto real com o fundo da marca: claro no tema claro, noir no escuro (como na home) */}
              <Image src="/images/dra-home-4x5.webp" alt="Dra. Luh Moura, biomédica" fill sizes="(min-width: 496px) 448px, calc(100vw - 48px)" className="object-cover object-top dark:hidden" priority />
              <Image src="/images/dra-home-noir-4x5.webp" alt="Dra. Luh Moura, biomédica" fill sizes="(min-width: 496px) 448px, calc(100vw - 48px)" className="hidden object-cover object-top dark:block" />
            </div>
            <div className="order-1 lg:order-2 text-center lg:text-left space-y-10">
              <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-card px-6 py-2.5 text-xs font-medium uppercase tracking-[0.3em] text-primary-ink shadow-sm">
                Biomédica e fundadora
              </div>
              <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] text-foreground">
                Quem é <br />
                <span className="text-gradient-rose italic">Dra. Luh Moura.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted-foreground font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                A Dra. Luh Moura é biomédica e criou a clínica para unir conhecimento científico, escuta atenta e um olhar cuidadoso para cada pessoa.
              </p>
              <p className="text-muted font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                Sua trajetória passa pelo estudo da anatomia facial e corporal e pela atualização constante em estética. Em cada atendimento, o compromisso é o mesmo: indicar só o que faz sentido para cada paciente, depois de uma avaliação individual e com respeito à naturalidade.
              </p>
            </div>
          </section>

          {/* Values */}
          <section className="space-y-16 sda-reveal">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
                <Sparkles className="h-4 w-4" />
                O Que Nos Move
              </div>
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05]">
                Valores que <br />
                <span className="text-gradient-rose italic">guiam cada decisão.</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              {values.map((value, i) => (
                <div key={i} className="space-y-6 group">
                  <div className="h-16 w-16 rounded-2xl bg-card flex items-center justify-center shadow-xl shadow-primary/5 group-hover:scale-110 transition-transform bg-texture">
                    {value.icon}
                  </div>
                  <h3 className="font-serif text-2xl font-medium">{value.title}</h3>
                  <p className="text-muted text-sm leading-relaxed font-light">{value.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* The Clinic */}
          <section className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-24 relative overflow-hidden sda-reveal">
            <div className="relative z-10 grid md:grid-cols-2 gap-16 items-center">
              <div className="space-y-8">
                <MapPin className="h-12 w-12 text-primary-ink" />
                <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Nosso <br /><span className="text-gradient-rose italic">espaço.</span></h2>
                <p className="text-muted-foreground font-light leading-relaxed text-lg">
                  Em Belo Horizonte, cuidamos de cada detalhe para que sua visita seja tranquila, confortável e acolhedora — um ambiente reservado e uma equipe atenta para te acompanhar do início ao fim da sua jornada.
                </p>
                <ul className="space-y-4 pt-4">
                  {["Ambiente Reservado & Acolhedor", "Protocolos de Biossegurança", "Atendimento Próximo e Personalizado"].map((t, idx) => (
                    <li key={idx} className="flex items-center gap-3 text-xs font-medium uppercase tracking-[0.2em] text-foreground">
                      <div className="h-1 w-4 bg-primary rounded-full" />
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
              {/* Sem foto de ambiente: uma imagem ilustrativa ao lado de "Nosso espaço" passaria por foto da clínica (CDC, art. 37).
                  Quando houver foto real da sala, do endereço licenciado, ela pode entrar aqui. */}
              <div className="relative flex aspect-square flex-col items-center justify-center gap-5 overflow-clip rounded-[3rem] bg-[var(--lm-vinho)] p-8 text-center text-[var(--lm-porcelana)] shadow-2xl shadow-primary/10 dark:[background-image:radial-gradient(120%_90%_at_50%_0%,#4A2D33_0%,var(--lm-vinho)_65%)] dark:ring-1 dark:ring-primary/25">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(251,246,244,0.16)_1px,transparent_1.6px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]"
                />
                <LogoMark onDark className="relative h-20" />
                <p className="relative font-serif text-2xl font-light italic">{CLINIC.address.district}, {CLINIC.address.city}</p>
                <p className="relative text-sm font-light">{CLINIC.address.street}</p>
                <p className="relative text-xs font-medium uppercase tracking-[0.2em] text-[var(--lm-blush)]">Com hora marcada</p>
              </div>
            </div>
          </section>

          {/* CTA */}
          <section className="text-center sda-reveal">
            <h3 className="font-serif text-4xl font-medium mb-6">Que tal começar por uma conversa?</h3>
            <p className="text-muted-foreground font-light leading-relaxed max-w-xl mx-auto mb-10">
              Tem alguma dúvida sobre nossa equipe ou protocolos? Confira nossas{" "}
              <Link href="/duvidas-frequentes" className="text-primary-ink underline underline-offset-4">perguntas frequentes</Link> ou fale diretamente com a gente.
            </p>
            <Link href="/contato" className={buttonClass({ size: "lg", block: true })}>
              Agendar Minha Avaliação
              <ChevronRight className="h-5 w-5" />
            </Link>
          </section>

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
