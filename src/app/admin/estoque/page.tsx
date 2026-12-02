import Link from "next/link";
import type { Metadata } from "next";
import { AlertTriangle, ChevronRight, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { buttonClass } from "@/lib/ui";
import { semaforo, situacaoValidade } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";

export const metadata: Metadata = { title: "Estoque | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dataCurta = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });
const ROTULO = { critical: "Sem estoque", warning: "Abaixo do mínimo", ok: "Em dia" } as const;
const COR = { critical: "bg-red-600", warning: "bg-amber-500", ok: "bg-emerald-600" } as const;

export default async function EstoquePage() {
  await requireStaff();
  const itens = await db.inventoryItem.findMany({ include: { batches: true }, orderBy: { name: "asc" } });
  const hoje = new Date();

  const linhas = itens
    .map((item) => {
      const validos = item.batches.filter((b) => b.currentQuantity > 0);
      const total = validos.reduce((s, b) => s + b.currentQuantity, 0);
      const vencidos = validos.filter((b) => situacaoValidade(b.expiryDate, hoje) === "vencido").length;
      const vencendo = validos.filter((b) => situacaoValidade(b.expiryDate, hoje) === "vence-em-30").length;
      const proxima = validos.map((b) => b.expiryDate).sort((a, b) => a.getTime() - b.getTime())[0];
      return { item, total, estado: semaforo(total, item.minThreshold), vencidos, vencendo, proxima };
    })
    .sort((a, b) => ({ critical: 0, warning: 1, ok: 2 })[a.estado] - ({ critical: 0, warning: 1, ok: 2 })[b.estado]);

  const alertas = linhas.reduce((s, l) => s + l.vencidos + l.vencendo, 0);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo
          voltar="/admin"
          titulo="Estoque"
          subtitulo="Lote e validade de cada produto"
          acao={
            <Link href="/admin/estoque/novo" className={buttonClass({ size: "sm" })}>
              <Plus className="h-4 w-4" /> Novo produto
            </Link>
          }
        />
        <Link href="/admin/estoque/novo" className={buttonClass({ block: true, className: "sm:hidden" })}>
          <Plus className="h-4 w-4" /> Novo produto
        </Link>

        {alertas > 0 && (
          <p role="status" className="flex items-start gap-2 rounded-xl border border-amber-500/50 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" /> {alertas} lote(s) vencido(s) ou vencendo em até 30 dias. Confira abaixo.
          </p>
        )}

        {linhas.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">Nenhum produto cadastrado ainda.</p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {linhas.map(({ item, total, estado, vencidos, vencendo, proxima }) => (
              <li key={item.id}>
                <Link href={`/admin/estoque/${item.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 hover:bg-secondary/50">
                  <span aria-hidden="true" className={`h-2.5 w-2.5 shrink-0 rounded-full ${COR[estado]}`} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">
                      {item.name}
                      {item.brand ? <span className="text-muted"> · {item.brand}</span> : null}
                    </p>
                    <p className="text-sm text-muted">
                      {total} {item.unit} · {ROTULO[estado]}
                      {proxima ? ` · vence ${dataCurta.format(proxima)}` : ""}
                      {vencidos ? ` · ${vencidos} lote vencido` : ""}
                      {vencendo ? ` · ${vencendo} vencendo` : ""}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
