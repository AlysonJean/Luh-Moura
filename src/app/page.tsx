import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Camera, Check, CheckCircle2, ChevronRight, Clock, MapPin, MessageCircle, Snowflake } from "lucide-react";
import { SiteNav } from "@/components/site-nav";
import { SiteFooter } from "@/components/site-footer";
import { BustoGiro } from "@/components/home/busto-giro";
import { TiltCard } from "@/components/home/tilt-card";
import { Marquee } from "@/components/home/marquee";
import { WhatsappIcon } from "@/components/whatsapp-icon";
import { LogoMark } from "@/components/logo";
import { buttonClass } from "@/lib/ui";
import { pageMetadata } from "@/lib/seo";
import { CLINIC, CLINIC_MAPS_URL, SITE_URL, clinicWhatsappUrl } from "@/lib/clinic";

export const metadata: Metadata = pageMetadata({
  title: "Clínica de Estética Avançada em Belo Horizonte | Luh Moura",
  description:
    "Estética avançada em Belo Horizonte com a Dra. Luh Moura, biomédica. Procedimentos faciais, corporais e de pele, indicados após avaliação individual. Agende pelo WhatsApp.",
  path: "/",
});

const AGENDAR_URL = clinicWhatsappUrl("Olá! Gostaria de agendar uma avaliação.");

/** Aviso para leitores de tela nos links que abrem o WhatsApp em outra aba. */
const NOVA_ABA = <span className="sr-only"> (abre o WhatsApp em nova aba)</span>;

const DESTAQUES = ["Avaliação individual", "Rosto e corpo", "Criolipólise em casa", "Portal de Evolução", "Jardim Montanhês · BH"];

// Cardápio da clínica em três frentes, pelo nome técnico e sem marca (Res. CFBM 330/2020, art. 11, f)
const PROCEDIMENTOS = [
  {
    n: "01",
    area: "Facial",
    title: "Rosto",
    text: "Harmonização facial, toxina botulínica, bioestimuladores de colágeno e ultrassom microfocado. Podem auxiliar no tratamento de linhas de expressão, perda de volume, flacidez e contornos.",
    href: "/procedimentos#facial",
    image: "/images/pv-facial-4x3.webp",
  },
  {
    n: "02",
    area: "Corporal",
    title: "Corpo",
    text: "Criolipólise, também em casa, ultrassom macrofocado, microagulhamento com radiofrequência e bioestimuladores. Podem auxiliar no tratamento da gordura localizada e da flacidez.",
    href: "/procedimentos#corporal",
    image: "/images/pv-corporal-4x3.webp",
  },
  {
    n: "03",
    area: "Pele",
    title: "Pele e regeneração",
    text: "Microagulhamento, skinbooster, polinucleotídeos (PDRN) e exossomos, que podem contribuir para a qualidade, a hidratação e a textura da pele.",
    href: "/procedimentos#pele",
    image: "/images/pv-escultura-1x1.webp",
  },
];

const PASSOS = [
  { title: "Conversa no WhatsApp", text: "Você conta o que gostaria de cuidar e agenda a avaliação.", icon: "/images/icones/pv-icone-conversa.webp" },
  { title: "Avaliação individual", text: "Anamnese, análise da região e explicação do que pode, ou não, ser indicado.", icon: "/images/icones/pv-icone-avaliacao.webp" },
  { title: "Plano sob medida", text: "Número de sessões, cuidados e investimento explicados com clareza, para você decidir com calma.", icon: "/images/icones/pv-icone-plano.webp" },
  { title: "Sessões e acompanhamento", text: "Na clínica ou em casa, conforme o procedimento, com o seu plano acompanhado no Portal de Evolução.", icon: "/images/icones/pv-icone-acompanhamento.webp" },
];

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "HealthAndBeautyBusiness",
  "@id": `${SITE_URL}/#clinica`,
  name: CLINIC.name,
  url: SITE_URL,
  image: `${SITE_URL}/images/dra-home-4x5.webp`,
  logo: `${SITE_URL}/brand/icon-512.png`,
  telephone: CLINIC.phoneE164,
  taxID: CLINIC.cnpj,
  address: {
    "@type": "PostalAddress",
    streetAddress: CLINIC.address.street,
    addressLocality: CLINIC.address.city,
    addressRegion: CLINIC.address.state,
    postalCode: CLINIC.address.postalCode,
    addressCountry: "BR",
  },
  hasMap: CLINIC_MAPS_URL,
  areaServed: { "@type": "City", name: "Belo Horizonte" },
  openingHoursSpecification: CLINIC.hours.map((h) => ({
    "@type": "OpeningHoursSpecification",
    dayOfWeek: h.days,
    opens: h.opens,
    closes: h.closes,
  })),
  sameAs: [CLINIC.instagramUrl],
};

/* "<" escapado: nenhum texto dos dados consegue fechar a tag <script> */
const JSON_LD_HTML = JSON.stringify(JSON_LD).replace(/</g, "\\u003c");

// As duas esculturas do topo: o rosto (cuidados faciais) à esquerda e o corpo (cuidados corporais) à direita.
// Os vídeos giram para a esquerda; o busto vai espelhado para também olhar para o centro.
const ESCULTURAS = [
  { pasta: "/hero", nome: "Rosto", espelhar: true, ordem: "lg:order-1 deitado:order-1" },
  { pasta: "/hero/corpo", nome: "Corpo", espelhar: false, ordem: "lg:order-3 deitado:order-3" },
];

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD_HTML }} />

      <SiteNav ctaHref={AGENDAR_URL} ctaLabel="Agendar" portalHref="/portal" portalLabel="Meu portal" />

      <main>
        {/* Abertura imersiva: rosto à esquerda, texto centralizado e corpo à direita, as duas peças viradas para o centro. Até o tablet em pé, as duas vêm lado a lado antes do texto e o botão principal cabe na primeira tela; três colunas a partir de lg e no celular deitado (variante deitado, em globals.css). */}
        {/* No tema claro, faixa bege de estúdio no tom do fundo dos vídeos, mais escura nas bordas como a luz das duas peças; no escuro, a página */}
        <section className="relative bg-[linear-gradient(90deg,#E3DBD0_0%,#ECE6DC_50%,#E3DBD0_100%)] dark:bg-none">
          <div className="mx-auto grid max-w-7xl items-center gap-2 px-5 pb-14 pt-20 sm:px-8 sm:pt-28 lg:min-h-[92svh] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-8 lg:pb-20 lg:pt-28 deitado:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1fr)] deitado:gap-6 deitado:pb-10">
            {/* Celular: as duas lado a lado, cada uma num quadro 3:5. A partir de lg o invólucro some (contents) e cada peça vira uma coluna, com o texto entre elas. */}
            <div className="relative -mx-5 flex h-[36svh] min-h-[240px] max-h-[360px] justify-center sm:mx-0 lg:contents deitado:contents">
              {ESCULTURAS.map((peca, i) => (
                <div key={peca.pasta} className={`relative aspect-[3/5] h-full lg:h-auto lg:max-h-[min(76svh,680px)] lg:w-full deitado:h-auto deitado:max-h-[72svh] deitado:w-full ${peca.ordem}`}>
                  <BustoGiro pasta={peca.pasta} espelhar={peca.espelhar} prioridade={i === 0} className="h-full w-full" />
                  {/* Rótulo só em colunas: no celular, o título vem logo abaixo e o rótulo encostaria no sobretítulo */}
                  <p aria-hidden="true" className="eyebrow absolute inset-x-0 bottom-0 hidden text-center lg:block deitado:block">
                    {peca.nome}
                  </p>
                </div>
              ))}
            </div>

            <div className="relative z-10 -mt-6 space-y-6 text-center lg:order-2 lg:mt-0 lg:space-y-7 deitado:order-2 deitado:mt-0 deitado:space-y-4">
              <p className="eyebrow">
                Dra. Luh Moura · Biomédica
                {CLINIC.crbm ? ` · CRBM-3 nº ${CLINIC.crbm}` : ""}
              </p>
              <h1 className="font-serif text-[length:var(--font-size-hero)] font-light leading-[0.95] tracking-[-0.01em] text-balance lg:text-[length:clamp(2.75rem,4.3vw,4.5rem)] deitado:text-[length:clamp(2rem,4.4vw,3rem)]">
                Estética avançada <span className="italic text-gradient-rose">em Belo Horizonte.</span>
              </h1>
              <p className="mx-auto max-w-xl text-base font-light leading-relaxed text-muted sm:text-xl lg:text-lg deitado:text-base">
                Procedimentos faciais, corporais e de pele, sempre indicados depois de uma avaliação individual.
              </p>
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
                <a href={AGENDAR_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ size: "lg", block: true, className: "whitespace-nowrap" })}>
                  <WhatsappIcon className="h-5 w-5" />
                  Agendar avaliação
                  {NOVA_ABA}
                </a>
                <Link href="/criolipolise-em-casa" className={buttonClass({ variant: "ghost", size: "lg", block: true, className: "group whitespace-nowrap sm:px-4" })}>
                  Criolipólise em casa
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Faixa contínua de destaques, com pausa (WCAG 2.2.2) */}
        <Marquee items={DESTAQUES} />

        {/* Procedimentos */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="reveal-on-scroll max-w-2xl space-y-4">
            <p className="eyebrow">Procedimentos</p>
            <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
              Cuidado com critério, <span className="italic">do rosto ao corpo.</span>
            </h2>
            <p className="text-base font-light leading-relaxed text-muted sm:text-lg">
              Cada procedimento é indicado só depois da avaliação, e os resultados variam de pessoa para pessoa. Todo procedimento tem contraindicações e pode causar efeitos adversos, que explicamos antes de qualquer sessão.
            </p>
          </div>

          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {PROCEDIMENTOS.map((t) => (
              <div key={t.title} className="reveal-on-scroll">
                <TiltCard className="h-full rounded-[2rem]">
                  {/* Link esticado: o nome acessível é só o título, e o cartão inteiro continua clicável */}
                  <article className="glass-card relative flex h-full min-h-[17rem] flex-col gap-4 rounded-[2rem] p-7 sm:p-9">
                    {/* Faixa de imagem 3:2, só a partir do tablet: margens negativas iguais ao padding encostam a imagem nas bordas do cartão. Vem antes do título, e o link esticado continua por cima dela. */}
                    <div aria-hidden="true" className="relative -mx-7 -mt-7 hidden aspect-[3/2] shrink-0 overflow-hidden rounded-t-[2rem] sm:-mx-9 sm:-mt-9 md:block">
                      <Image
                        src={t.image}
                        alt=""
                        fill
                        sizes="(min-width: 1280px) 392px, (min-width: 768px) calc((100vw - 104px) / 3), 100vw"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex items-center justify-between">
                      <span aria-hidden="true" className="font-serif text-5xl font-light text-primary lining-nums">
                        {t.n}
                      </span>
                      <span className="eyebrow">{t.area}</span>
                    </div>
                    <h3 className="font-serif text-3xl font-medium leading-tight">
                      <Link
                        href={t.href}
                        className="after:absolute after:inset-0 after:rounded-[2rem] focus-visible:outline-hidden focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-ring"
                      >
                        {t.title}
                      </Link>
                    </h3>
                    <p className="font-light leading-relaxed text-muted">{t.text}</p>
                    <span aria-hidden="true" className="mt-auto inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink">
                      Saiba mais
                      <ArrowRight className="h-4 w-4 transition-transform group-hover/tilt:translate-x-1" />
                    </span>
                  </article>
                </TiltCard>
              </div>
            ))}
          </div>
        </section>

        {/* Quem está à frente: o rosto da clínica logo nas primeiras rolagens */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="grid items-center gap-10 md:grid-cols-5">
            <div className="reveal-on-scroll relative aspect-[4/5] overflow-hidden rounded-[2rem] md:col-span-2">
              {/* Foto real com o fundo da marca: claro no tema claro, noir no escuro */}
              <Image
                src="/images/dra-home-4x5.webp"
                alt="Dra. Luh Moura, biomédica"
                fill
                sizes="(min-width: 1280px) 463px, (min-width: 768px) 40vw, 100vw"
                className="object-cover dark:hidden"
              />
              <Image
                src="/images/dra-home-noir-4x5.webp"
                alt="Dra. Luh Moura, biomédica"
                fill
                sizes="(min-width: 1280px) 463px, (min-width: 768px) 40vw, 100vw"
                className="hidden object-cover dark:block"
              />
            </div>
            <div className="reveal-on-scroll space-y-6 md:col-span-3">
              <p className="eyebrow">À frente da clínica</p>
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
                Dra. Luh Moura, <span className="italic">biomédica.</span>
              </h2>
              {CLINIC.crbm && <p className="text-sm text-muted">CRBM-3 nº {CLINIC.crbm}</p>}
              <p className="max-w-xl font-light leading-relaxed text-muted sm:text-lg">
                Fundadora da {CLINIC.name}. Cada atendimento começa por uma escuta atenta e uma avaliação individual, com respeito à naturalidade de cada pessoa.
              </p>
              <Link href="/quem-somos" className={buttonClass({ variant: "ghost", className: "group -ml-2" })}>
                Conheça a trajetória
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* Destaque: criolipólise em casa (superfície Vinho fixa nos dois temas) */}
        <section className="px-5 sm:px-8">
          <div className="reveal-on-scroll relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-[var(--lm-vinho)] px-6 py-14 text-[var(--lm-porcelana)] sm:rounded-[3rem] sm:px-14 sm:py-20 dark:[background-image:radial-gradient(120%_90%_at_85%_0%,#4A2D33_0%,var(--lm-vinho)_60%)] dark:ring-1 dark:ring-primary/25">
            {/* Fundo de imagem atrás da textura de pontos; a cor Vinho continua como base. Quadrada e alinhada à direita no celular, 16:9 a partir do tablet. */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <Image src="/images/pv-vinho-1x1.webp" alt="" fill sizes="100vw" className="object-cover object-right md:hidden" />
              <Image src="/images/pv-vinho-16x9.webp" alt="" fill sizes="(min-width: 1344px) 1280px, 100vw" className="hidden object-cover md:block" />
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 [background-image:radial-gradient(rgba(251,246,244,0.16)_1px,transparent_1.6px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_85%_25%,black,transparent_65%)]"
            />
            <div className="relative grid gap-12 md:grid-cols-2 md:items-center">
              <div className="space-y-6">
                <span className="inline-flex items-center gap-2 rounded-full border border-[var(--lm-rose-metalico)]/50 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-[var(--lm-blush)]">
                  <Snowflake className="h-4 w-4" />
                  Atendimento em casa
                </span>
                <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
                  Criolipólise <span className="italic">no conforto da sua casa.</span>
                </h2>
                <p className="max-w-lg font-light leading-relaxed">
                  A sessão acontece no seu espaço, depois da avaliação individual e da anamnese, seguindo os protocolos de biossegurança da clínica. As contraindicações e os cuidados são explicados antes de começar.
                </p>
                <ul className="space-y-3">
                  {["Avaliação antes de qualquer sessão", "Horário combinado com você", "Privacidade de um ambiente conhecido"].map((item) => (
                    <li key={item} className="flex items-center gap-3 font-light">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[var(--lm-porcelana)]/40">
                        <Check className="h-3.5 w-3.5 text-[var(--lm-porcelana)]" />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="flex flex-col gap-3 pt-2 sm:flex-row">
                  <a
                    href={clinicWhatsappUrl("Olá! Gostaria de saber sobre a criolipólise em casa.")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass({ size: "lg", block: true, className: "bg-metal text-[var(--lm-noir)] shadow-none hover:bg-metal hover:brightness-105" })}
                  >
                    <WhatsappIcon className="h-5 w-5" />
                    Quero saber mais
                    {NOVA_ABA}
                  </a>
                  <Link
                    href="/criolipolise-em-casa"
                    className={buttonClass({ variant: "outline", size: "lg", block: true, className: "border-[var(--lm-porcelana)] text-[var(--lm-porcelana)] hover:bg-white/10" })}
                  >
                    Como funciona
                  </Link>
                </div>
              </div>

              {/* Visual do frio, só a partir do tablet: anéis finos que giram devagar (CSS puro, parados com "reduzir movimento") */}
              <div aria-hidden="true" className="relative mx-auto hidden aspect-square w-full max-w-[22rem] md:block">
                <div className="absolute inset-0 rounded-full border border-[var(--lm-porcelana)]/25" />
                <div className="absolute inset-[9%] animate-[spin-slow_38s_linear_infinite] rounded-full border border-dashed border-[var(--lm-porcelana)]/30" />
                <div className="absolute inset-[20%] animate-[spin-slow_26s_linear_infinite_reverse] rounded-full border border-[var(--lm-porcelana)]/20" />
                <div className="absolute inset-[31%] rounded-full border border-[var(--lm-rose-metalico)]/60" />
                <div className="absolute inset-[31%] flex items-center justify-center">
                  <Snowflake className="h-16 w-16 text-[var(--lm-blush)]" strokeWidth={0.75} />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Como funciona */}
        <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 sm:py-28">
          <div className="reveal-on-scroll max-w-2xl space-y-4">
            <p className="eyebrow">Como funciona</p>
            <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
              Do primeiro contato <span className="italic">ao acompanhamento.</span>
            </h2>
          </div>

          <div className="relative mt-14">
            {/* Desktop: linha do 1º ao 4º círculo, que se preenche com a rolagem (onde o navegador suporta) */}
            <div aria-hidden="true" className="absolute left-5 right-[calc((100%_-_6rem)/4_-_1.25rem)] top-5 hidden h-px bg-border md:block">
              <div className="scroll-progress-x h-full w-full bg-primary" />
            </div>
            <ol className="relative grid gap-10 md:grid-cols-4 md:gap-8">
              {PASSOS.map((p, i) => (
                <li key={p.title} className="reveal-on-scroll relative pl-16 md:pl-0 md:pt-16">
                  {/* Celular: um trecho de linha entre cada círculo e o seguinte; o último passo não tem */}
                  {i < PASSOS.length - 1 && (
                    <span aria-hidden="true" className="absolute left-5 top-10 h-full w-px bg-border md:hidden">
                      <span className="scroll-progress-y block h-full w-full bg-primary" />
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full border border-primary bg-background font-serif text-xl italic text-primary-ink lining-nums ring-8 ring-background"
                  >
                    {i + 1}
                  </span>
                  {/* Ícone 3D do passo, só a partir do tablet; no celular fica só o círculo numerado */}
                  <Image src={p.icon} alt="" width={112} height={112} sizes="56px" className="mb-4 hidden h-14 w-14 md:block" />
                  <h3 className="font-serif text-2xl font-medium leading-tight">{p.title}</h3>
                  <p className="mt-2 font-light leading-relaxed text-muted">{p.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Divisória decorativa: fita rosé entre as seções, só a partir do tablet */}
        <div aria-hidden="true" className="mx-auto hidden max-w-3xl px-5 sm:px-8 md:block">
          <Image
            src="/images/pv-faixa-fita-4x1.webp"
            alt=""
            width={2400}
            height={600}
            sizes="(min-width: 768px) 704px, 100vw"
            className="h-auto w-full"
          />
        </div>

        {/* Portal de Evolução */}
        <section className="mx-auto max-w-7xl px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="grid items-center gap-14 md:grid-cols-2">
            {/* Ilustração fiel ao portal real (tratamentos, fotos no prontuário e contato), sem números nem dados de pacientes */}
            <figure className="order-2 mx-auto w-full max-w-[19rem] md:order-1 md:max-w-[22rem]">
              <TiltCard className="rounded-[2.5rem]">
                <div aria-hidden="true" className="rounded-[2.5rem] border border-border bg-card p-3 shadow-2xl shadow-primary/10">
                  <div className="min-h-[27rem] space-y-4 rounded-[1.75rem] bg-background p-5">
                    <div className="flex items-center gap-2">
                      <LogoMark className="h-9 md:h-10" />
                      <span className="text-xs font-medium uppercase tracking-[0.2em] text-muted">Portal de Evolução</span>
                    </div>
                    <p className="pt-2 font-serif text-2xl font-light italic">Bem-vinda.</p>
                    <div className="space-y-2">
                      <p className="text-xs font-medium uppercase tracking-[0.2em] text-muted">Meus tratamentos</p>
                      <div className="flex items-center justify-between gap-4 rounded-[0.75rem] border border-border bg-card p-4">
                        <div className="flex-1 space-y-2">
                          <span className="block h-2.5 w-3/4 rounded-full bg-secondary" />
                          <span className="block h-2 w-1/2 rounded-full bg-secondary" />
                        </div>
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-border" />
                      </div>
                    </div>
                    <div className="relative overflow-hidden rounded-[0.75rem] bg-[var(--lm-vinho)] p-4 text-[var(--lm-porcelana)]">
                      <span className="block h-px w-8 bg-metal" />
                      <p className="mt-2 font-serif text-lg font-light italic">Fotos de evolução</p>
                      <p className="text-xs font-light">Ficam no seu prontuário.</p>
                      <Camera className="absolute -bottom-3 -right-3 h-16 w-16 rotate-12 text-white/5" />
                    </div>
                    <div className="flex items-center justify-between gap-3 rounded-[0.75rem] border border-border bg-card p-4">
                      <span className="flex items-center gap-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-secondary">
                          <MessageCircle className="h-4 w-4 text-muted" />
                        </span>
                        <span className="text-sm font-medium">Falar com a equipe</span>
                      </span>
                      <ChevronRight className="h-4 w-4 text-primary-ink" />
                    </div>
                  </div>
                </div>
              </TiltCard>
              <figcaption className="mt-4 text-center text-xs text-muted">Ilustração do Portal de Evolução, sem dados de pacientes.</figcaption>
            </figure>

            <div className="reveal-on-scroll order-1 space-y-6 md:order-2">
              <p className="eyebrow">Portal de Evolução</p>
              <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
                Seu cuidado, <span className="italic">acompanhado de perto.</span>
              </h2>
              <p className="max-w-lg font-light leading-relaxed text-muted">
                Um espaço individual para acompanhar os seus tratamentos e as sessões já feitas. O acesso é por um link de uso único que a clínica envia pelo WhatsApp.
              </p>
              <Link href="/portal" className={buttonClass({ variant: "outline", block: true, className: "group" })}>
                Acessar meu portal
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </div>
        </section>

        {/* Chamada final */}
        <section className="px-5 pb-20 sm:px-8 sm:pb-28">
          <div className="reveal-on-scroll relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] glass-card px-6 py-14 text-center sm:rounded-[3rem] sm:px-14 sm:py-20">
            {/* Fundo: no tema claro, moldura de esculturas com o centro livre para o texto (vertical no celular, horizontal a partir do tablet); no escuro, o brilho ambiente */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <Image src="/images/pv-moldura-9x16.webp" alt="" fill sizes="100vw" className="object-cover md:hidden dark:hidden" />
              <Image
                src="/images/pv-moldura-16x9.webp"
                alt=""
                fill
                sizes="(min-width: 1088px) 1024px, 100vw"
                className="hidden object-cover md:block dark:hidden"
              />
              <div className="absolute inset-0 hidden mesh-bg dark:block" />
            </div>
            <h2 className="font-serif text-[length:var(--font-size-section)] font-light leading-tight">
              Vamos <span className="italic">conversar?</span>
            </h2>
            <p className="mx-auto mt-4 max-w-lg font-light leading-relaxed text-muted">
              Na avaliação, fazemos a anamnese, entendemos os seus objetivos e explicamos o que pode ser indicado para o seu caso.
            </p>
            <div className="mt-8 flex justify-center">
              <a href={AGENDAR_URL} target="_blank" rel="noopener noreferrer" className={buttonClass({ size: "lg", block: true, className: "whitespace-nowrap" })}>
                <WhatsappIcon className="h-5 w-5" />
                Agendar avaliação
                {NOVA_ABA}
              </a>
            </div>
            <div className="mx-auto mt-8 flex max-w-xl flex-col items-center gap-4 text-sm text-muted sm:flex-row sm:items-start sm:justify-center sm:gap-10">
              <a
                href={CLINIC_MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-start gap-2 text-left transition-colors hover:text-foreground"
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                <span>
                  {CLINIC.address.street}, {CLINIC.address.district}
                  <br />
                  {CLINIC.address.city} ({CLINIC.address.state}) · <span className="whitespace-nowrap">{CLINIC.address.postalCode}</span>
                  <span className="sr-only"> (abre o mapa em nova aba)</span>
                </span>
              </a>
              <p className="flex items-start gap-2 text-left">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
                <span>
                  {CLINIC.hours.map((h) => (
                    <span key={h.label} className="block">
                      {h.label}: {h.value}
                    </span>
                  ))}
                </span>
              </p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
