import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { MarketingNav } from "@/components/marketing-nav";
import { SiteFooter } from "@/components/site-footer";
import { NoiseFilter } from "@/components/noise-filter";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Página não encontrada | Luh Moura",
  robots: { index: false },
};

/** 404 do site inteiro (endereços que não existem e chamadas a notFound()). Mobile-first: uma coluna centralizada. */
export default function NotFound() {
  return (
    <div className="min-h-screen bg-background relative selection:bg-primary/20 mesh-bg">
      <NoiseFilter />

      <MarketingNav label="Página não encontrada" ctaHref="/" ctaLabel="Início" />

      <main className="container mx-auto px-6 pb-24 pt-28 sm:pt-36">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-8 text-center sm:gap-10">
          {/* Primeira coisa da tela e maior elemento: é o LCP, por isso priority. */}
          <figure className="w-full max-w-md">
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] shadow-xl shadow-primary/10 sm:rounded-[2.5rem]">
              <Image src="/images/pv-404-4x3.webp" alt="" fill priority sizes="(min-width: 512px) 448px, 100vw" className="object-cover" />
            </div>
            <figcaption className="mt-2 text-xs text-muted">Ilustração criada com IA.</figcaption>
          </figure>

          <div className="space-y-5">
            <p className="eyebrow">Erro 404</p>
            <h1 className="font-serif text-[length:var(--font-size-section)] font-light leading-[1.05] text-foreground">
              Esta página <span className="italic">não existe.</span>
            </h1>
            <p className="mx-auto max-w-md text-base font-light leading-relaxed text-muted sm:text-lg">
              O endereço pode ter mudado ou estar digitado com algum erro. Volte para o início ou, se preferir, fale com a nossa equipe.
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/" className={buttonClass({ size: "lg", block: true })}>
              Voltar para o início
            </Link>
            <Link href="/contato" className={buttonClass({ variant: "ghost" })}>
              Falar com a clínica
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
