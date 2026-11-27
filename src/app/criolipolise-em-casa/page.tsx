import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { Home, Lock, HeartHandshake, MessageSquare, CheckCircle2, ChevronDown, Sparkles, Cpu, Thermometer } from "lucide-react";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { pageMetadata } from "@/lib/seo";
import { NoiseFilter } from "@/components/noise-filter";
import { buttonClass } from "@/lib/ui";
import { CLINIC, clinicWhatsappUrl } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Criolipólise em casa em BH: atendimento a domicílio",
  description: "Criolipólise em casa em Belo Horizonte: a sessão acontece após avaliação individual e anamnese. Agende sua avaliação pelo WhatsApp.",
  path: "/criolipolise-em-casa",
  image: { url: "/images/og-criolipolise-em-casa.jpg", width: 1200, height: 630, alt: "Criolipólise em casa · Luh Moura" },
});

const whatsappHref = clinicWhatsappUrl("Olá! Vi a página de Criolipólise em Casa e gostaria de agendar uma avaliação.");

const beneficios = [
  {
    title: "Comodidade",
    description: "Sem deslocamento, sem trânsito e sem sala de espera. A sessão é marcada em um horário combinado com você e acontece no seu espaço.",
    icon: <Home className="h-6 w-6 text-primary-ink" />
  },
  {
    title: "Privacidade",
    description: "Você se sente à vontade em um ambiente conhecido, sem se preocupar com olhares ou agendas de terceiros.",
    icon: <Lock className="h-6 w-6 text-primary-ink" />
  },
  {
    title: "Atenção Individual",
    description: "Atendimento dedicado a você, sem pressa, com tempo para tirar todas as suas dúvidas.",
    icon: <HeartHandshake className="h-6 w-6 text-primary-ink" />
  }
];

const techFeatures = [
  {
    title: "Criolipólise",
    description: "O resfriamento controlado das placas atua sobre a gordura localizada, com aquecimento gradual da região ao final da sessão.",
    icon: "/images/icones/pv-icone-crio.webp",
  },
  {
    title: "Ultracavitação",
    description: "Ultrassom que atua sobre a gordura localizada e pode auxiliar na melhora do contorno corporal, de forma não invasiva.",
    icon: "/images/icones/pv-icone-ultracavitacao.webp",
  },
  {
    title: "Ondas de choque",
    description: "Ondas acústicas aplicadas na região, que podem contribuir para a melhora da textura da pele e do aspecto da celulite.",
    icon: "/images/icones/pv-icone-ondas.webp",
  },
  {
    title: "LED",
    description: "Fototerapia que pode estimular a produção de colágeno e contribuir para uma pele de aspecto mais uniforme.",
    icon: "/images/icones/pv-icone-led.webp",
  },
];

const passos = [
  "Você chama a clínica no WhatsApp e agenda sua avaliação.",
  "Na avaliação presencial, antes da primeira sessão, fazemos a anamnese, examinamos a região e explicamos se o procedimento é indicado para você, com as contraindicações e os cuidados.",
  "A sessão acontece na sua casa, seguindo os protocolos de biossegurança da clínica: higienização do aparelho e orientações antes e depois da sessão.",
  "Você recebe as orientações de pós-sessão e um plano de acompanhamento individual.",
];

const faqItems = [
  {
    q: "A criolipólise em casa é segura?",
    a: "É um procedimento não invasivo, feito somente após avaliação e anamnese, seguindo os protocolos de biossegurança da clínica. Como todo procedimento estético, tem contraindicações e cuidados, que explicamos antes da sessão, e pode causar reações passageiras na região, como vermelhidão ou dormência. Em casos raros, podem ocorrer complicações, como queimadura pelo frio ou aumento da gordura na região tratada (hiperplasia adiposa paradoxal). Por isso a sessão só acontece depois da avaliação e segue as orientações do fabricante do aparelho. Se a avaliação mostrar que não é indicado para você, a sessão não é feita."
  },
  {
    q: "Dói?",
    a: "É comum sentir frio intenso e algum desconforto nos primeiros minutos, que costumam diminuir à medida que a região fica temporariamente menos sensível. A sensação varia de pessoa para pessoa."
  },
  {
    q: "Quantas sessões são necessárias?",
    a: "Depende de cada pessoa e da região tratada. A quantidade é definida na avaliação, em um plano individual para o seu caso."
  },
  {
    q: "Quando começo a notar mudanças?",
    a: "O processo é gradual: nas semanas seguintes à sessão, o organismo processa aos poucos as células de gordura atingidas pelo frio. O tempo e a intensidade das mudanças variam de pessoa para pessoa."
  },
  {
    q: "Criolipólise emagrece?",
    a: "Não. A criolipólise é voltada para a gordura localizada e não é um tratamento para perda de peso. Ela não substitui alimentação equilibrada nem atividade física."
  },
  {
    q: "Como faço para agendar?",
    a: "Toque no botão de WhatsApp nesta página e fale com a nossa equipe para agendar sua avaliação. O atendimento é feito com hora marcada, conforme a disponibilidade da agenda."
  },
];

export default function CriolipoliseEmCasa() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  };

  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      <NoiseFilter />

      <MarketingNav label="Atendimento Domiciliar" ctaHref="#agendar" ctaLabel="Agendar" />

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36 md:pt-48">
        <div className="max-w-6xl mx-auto space-y-32">

          {/* Hero */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            <div className="text-center lg:text-left space-y-10">
              <div className="inline-flex items-center gap-3 rounded-full border border-primary/20 bg-card px-6 py-2.5 text-xs font-medium uppercase tracking-[0.3em] text-primary-ink shadow-sm">
                <Home className="h-3.5 w-3.5" />
                Atendimento Domiciliar
              </div>
              <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] text-foreground">
                Criolipólise <br />
                <span className="text-gradient-rose italic">no conforto da sua casa.</span>
              </h1>
              <p className="text-lg sm:text-xl text-muted font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
                Uma tecnologia não invasiva que pode contribuir para a redução da gordura localizada, com a privacidade e a comodidade do atendimento na sua casa, em Belo Horizonte.
              </p>
              <div className="flex flex-col items-center lg:items-start gap-4">
                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClass({ size: "lg", block: true })}
                >
                  <MessageSquare className="h-5 w-5" />
                  Agendar minha avaliação
                </a>
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted">
                  Atendimento por agendamento • Vagas conforme disponibilidade
                </p>
              </div>
            </div>
            <figure className="max-w-lg w-full mx-auto">
              <div className="relative aspect-[4/3] w-full rounded-[3rem] overflow-hidden shadow-2xl shadow-primary/10">
                <Image src="/images/pv-crio-casa-4x3.webp" alt="" fill sizes="(min-width: 560px) 512px, calc(100vw - 48px)" className="object-cover" priority />
              </div>
              <figcaption className="mt-2 text-xs text-muted text-center lg:text-left">Imagem ilustrativa criada com IA.</figcaption>
            </figure>
          </section>

          {/* O que é */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            {/* Imagem só decorativa: aparece a partir do desktop para não alongar a página no celular. */}
            <div className="hidden lg:block lg:order-1 relative aspect-square w-full max-w-md mx-auto rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/10">
              <Image src="/images/pv-crio-geada-1x1.webp" alt="" fill sizes="448px" className="object-cover" />
            </div>
            <div className="order-1 lg:order-2 space-y-6 text-center lg:text-left">
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05]">
                O que é a <br />
                <span className="text-gradient-rose italic">Criolipólise?</span>
              </h2>
              <p className="text-muted font-light leading-relaxed text-lg max-w-xl mx-auto lg:mx-0">
                A criolipólise é uma tecnologia não invasiva que usa o resfriamento controlado para atuar sobre as células de gordura localizada. Nas semanas seguintes, o organismo processa naturalmente essas células, o que pode contribuir para a redução gradual das medidas da região tratada. Não envolve cortes, agulhas nem anestesia e, em geral, a rotina pode ser retomada logo depois, conforme a orientação recebida. O resultado varia de pessoa para pessoa.
              </p>
            </div>
          </section>

          {/* Tecnologia */}
          <section className="space-y-16 sda-reveal">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
                <Cpu className="h-4 w-4" />
                Equipamento Profissional
              </div>
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05]">
                Tecnologia <br />
                <span className="text-gradient-rose italic">4 em 1.</span>
              </h2>
              <p className="text-muted font-light leading-relaxed text-lg max-w-xl mx-auto">
                Levamos até você um aparelho 4 em 1 com criolipólise, ultracavitação, ondas de choque e LED. A avaliação define quais dessas tecnologias usar e em quais regiões. Cada uma tem contraindicações e pode causar efeitos adversos, que explicamos antes de usar.
              </p>
            </div>
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Imagem só decorativa (sem aparelho nem marca): aparece a partir do desktop para não alongar a página no celular. */}
              <div className="hidden lg:block relative aspect-square w-full max-w-md mx-auto rounded-[2rem] overflow-hidden shadow-2xl shadow-primary/10">
                <Image src="/images/pv-4em1-mosaico-1x1.webp" alt="" fill sizes="448px" className="object-cover" />
              </div>
              <div className="space-y-10">
                {techFeatures.map((feature, i) => (
                  <div key={i} className="flex gap-5">
                    {/* Ícone 3D com transparência: sem fundo nem sombra no quadradinho, que só apareceriam nos cantos. */}
                    <div className="h-12 w-12 shrink-0">
                      <Image src={feature.icon} alt="" width={96} height={96} sizes="48px" className="h-12 w-12" />
                    </div>
                    <div className="space-y-1.5">
                      <h3 className="font-serif text-lg font-medium">{feature.title}</h3>
                      <p className="text-muted text-sm leading-relaxed font-light">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="glass-card rounded-[3rem] p-10 md:p-12 flex flex-col md:flex-row items-center gap-8 text-center md:text-left">
              <Thermometer className="h-12 w-12 text-primary-ink shrink-0" />
              <p className="text-muted font-light leading-relaxed">
                A temperatura é acompanhada na tela do aparelho durante toda a sessão. A indicação para a sua pele e para cada região é definida na avaliação.
              </p>
            </div>
          </section>

          {/* Por que em casa */}
          <section className="space-y-16 sda-reveal">
            <div className="max-w-2xl mx-auto text-center space-y-6">
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.4em] text-primary-ink">
                <Sparkles className="h-4 w-4" />
                A Diferença do Atendimento Domiciliar
              </div>
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05]">
                Por que <br />
                <span className="text-gradient-rose italic">em casa?</span>
              </h2>
            </div>
            <div className="grid md:grid-cols-3 gap-12">
              {beneficios.map((b, i) => (
                <div key={i} className="space-y-6 group text-center md:text-left">
                  <div className="h-16 w-16 rounded-2xl bg-card flex items-center justify-center shadow-xl shadow-primary/5 group-hover:scale-110 transition-transform bg-texture mx-auto md:mx-0">
                    {b.icon}
                  </div>
                  <h3 className="font-serif text-2xl font-medium">{b.title}</h3>
                  <p className="text-muted text-sm leading-relaxed font-light">{b.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Como funciona */}
          <section className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-20 sda-reveal space-y-12">
            <div className="max-w-2xl space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Como funciona o <br /><span className="text-gradient-rose italic">atendimento?</span></h2>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              {passos.map((passo, i) => (
                <div key={i} className="flex items-start gap-4">
                  <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0 text-primary-ink font-medium text-sm">
                    {i + 1}
                  </div>
                  <p className="text-muted font-light leading-relaxed pt-1.5">{passo}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Indicação / pontos de atenção */}
          <section className="grid lg:grid-cols-2 gap-16 items-center sda-reveal">
            <div className="space-y-6">
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1]">Vale para <br /><span className="text-gradient-rose italic">todo mundo?</span></h2>
              <p className="text-muted font-light leading-relaxed text-lg">
                A criolipólise é indicada para gordura localizada em pessoas com boa saúde geral. Gestantes, lactantes e pessoas com determinadas condições de saúde podem ter restrições — por isso, a primeira sessão só acontece depois de uma avaliação individual, para confirmar se o procedimento é adequado para você.
              </p>
            </div>
            <div className="glass-card rounded-[3rem] p-10 space-y-4 border-primary/5">
              <CheckCircle2 className="h-10 w-10 text-primary-ink" />
              <h3 className="font-serif text-xl font-medium">Responsável pelo atendimento</h3>
              <p className="text-muted text-sm font-light leading-relaxed">
                O atendimento segue os protocolos da clínica, sob a responsabilidade da {CLINIC.professional}, {CLINIC.profession.toLowerCase()}.
              </p>
              <Link href="/quem-somos" className="inline-flex min-h-11 items-center text-primary-ink font-medium uppercase text-xs tracking-widest underline underline-offset-4">
                Conhecer a {CLINIC.professional}
              </Link>
            </div>
          </section>

          {/* FAQ */}
          <section className="space-y-8 sda-reveal">
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-light leading-[1.1] text-center">Perguntas <br /><span className="text-gradient-rose italic">Rápidas.</span></h2>
            <div className="space-y-4 max-w-3xl mx-auto pt-8">
              {faqItems.map((item, i) => (
                <details key={i} className="group glass-card rounded-[2rem] border-primary/5 open:border-primary/20 transition-colors">
                  <summary className="flex items-center justify-between gap-6 cursor-pointer list-none px-8 py-6 text-sm md:text-base font-medium tracking-tight">
                    {item.q}
                    <ChevronDown className="h-5 w-5 text-primary-ink shrink-0 transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-8 pb-8 text-sm text-muted font-light leading-relaxed">
                    {item.a}
                  </p>
                </details>
              ))}
            </div>
          </section>

          {/* CTA Final */}
          <section id="agendar" className="glass-card rounded-[4rem] p-8 sm:p-12 md:p-20 text-center space-y-8 sda-reveal">
            <h3 className="font-serif text-4xl font-medium">Pronta para começar?</h3>
            <p className="text-muted font-light leading-relaxed max-w-md mx-auto">
              Fale com a nossa equipe pelo WhatsApp e agende sua avaliação. É nela que confirmamos se a criolipólise é indicada para você.
            </p>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonClass({ size: "lg", block: true })}
            >
              <MessageSquare className="h-5 w-5" />
              Falar no WhatsApp
            </a>
          </section>

        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
