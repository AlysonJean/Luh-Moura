import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronLeft } from "lucide-react";

/** Topo das páginas internas da equipe: voltar (44px), título e uma ação opcional à direita. */
export function AdminTopo({ voltar, titulo, subtitulo, acao }: { voltar: string; titulo: string; subtitulo?: string; acao?: ReactNode }) {
  return (
    <header className="flex items-start gap-3">
      <Link
        href={voltar}
        aria-label="Voltar"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-border bg-secondary transition-colors hover:bg-secondary/80"
      >
        <ChevronLeft className="h-6 w-6 text-primary-ink" />
      </Link>
      <div className="min-w-0 flex-1">
        <h1 className="font-serif text-2xl font-light leading-tight sm:text-3xl">{titulo}</h1>
        {subtitulo && <p className="mt-0.5 text-sm text-muted">{subtitulo}</p>}
      </div>
      {acao && <div className="hidden shrink-0 sm:block">{acao}</div>}
    </header>
  );
}
