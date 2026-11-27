import type { Metadata } from "next";
import Link from "next/link";
import { ChevronLeft, FileClock } from "lucide-react";
import { buttonClass } from "@/lib/ui";

export const metadata: Metadata = {
  title: "Termo de consentimento | Luh Moura Estética",
};

/*
 * Aceite desativado. O termo anterior era rascunho (procedimento fixo e texto provisório) e não pode valer como consentimento.
 * Quando a clínica aprovar o texto final de cada procedimento, publique-o aqui, volte a chamar POST /api/consent
 * e suba a TERM_VERSION da rota.
 */
export default function ConsentPage() {
  return (
    <div className="min-h-screen bg-background mesh-bg px-4 py-6 sm:p-6">
      <div className="max-w-xl mx-auto space-y-8">
        <div className="flex items-center gap-3">
          <Link
            href="/portal"
            aria-label="Voltar ao portal"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary text-primary-ink transition-colors hover:bg-primary/15"
          >
            <ChevronLeft className="h-6 w-6" />
          </Link>
          <h1 className="font-serif italic text-2xl font-medium tracking-tight text-foreground">Termo de consentimento</h1>
        </div>

        <section aria-labelledby="termo-em-atualizacao" className="glass-card rounded-3xl p-6 sm:p-8 shadow-xl space-y-5">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-primary-ink">
              <FileClock className="h-5 w-5" />
            </span>
            <h2 id="termo-em-atualizacao" className="font-serif text-xl font-medium text-foreground">Termo em atualização</h2>
          </div>

          <p className="text-base leading-relaxed text-foreground">
            O termo de consentimento do seu procedimento está sendo revisado. A clínica vai enviar a versão final antes da sua sessão.
          </p>

          <Link href="/portal" className={buttonClass({ variant: "outline", block: true })}>
            Voltar ao portal
          </Link>
        </section>
      </div>
    </div>
  );
}
