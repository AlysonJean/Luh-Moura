import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pencil } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { MOTIVOS_BAIXA, loteFefo, semaforo, situacaoValidade } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";
import { BaixaEstoque, EntradaLote, ProdutoForm } from "@/components/admin/estoque-forms";
import { baixaEstoque, entradaLote, salvarProduto } from "@/app/admin/estoque/actions";

export const metadata: Metadata = { title: "Produto | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const dataCurta = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });
const dataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short", timeZone: "America/Sao_Paulo" });
const VALIDADE = { vencido: "Vencido", "vence-em-30": "Vence em até 30 dias", ok: "" } as const;

export default async function ProdutoPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ editar?: string }> }) {
  const session = await requireStaff();
  const { id } = await params;
  const { editar } = await searchParams;
  const item = await db.inventoryItem.findUnique({
    where: { id },
    include: {
      batches: { orderBy: { expiryDate: "asc" } },
      movements: { orderBy: { createdAt: "desc" }, take: 30, include: { batch: { select: { lotNumber: true } }, patient: { select: { id: true, name: true } } } },
    },
  });
  if (!item) notFound();

  // O histórico mostra nomes de pacientes (uso do lote): leitura registrada
  if (item.movements.some((m) => m.patientId)) {
    await db.auditLog.create({ data: { userId: session.user.id, action: "VIEW_STOCK_HISTORY", resourceId: id } });
  }

  const hoje = new Date();
  const comSaldo = item.batches.filter((b) => b.currentQuantity > 0);
  const total = comSaldo.reduce((s, b) => s + b.currentQuantity, 0);
  const sugerido = loteFefo(comSaldo, hoje);
  const pacientes = await db.patient.findMany({ where: { inactivatedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const estado = semaforo(total, item.minThreshold);

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-8 p-4 pb-28 sm:p-8">
        <AdminTopo voltar="/admin/estoque" titulo={item.name} subtitulo={`${item.brand ? item.brand + " · " : ""}${total} ${item.unit} em estoque · mínimo ${item.minThreshold}`} />

        {estado !== "ok" && (
          <p role="status" className="rounded-xl border border-amber-500/50 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:bg-amber-950/40 dark:text-amber-100">
            {estado === "critical" ? "Sem estoque." : "Abaixo do estoque mínimo: hora de repor."}
          </p>
        )}

        <div className="grid gap-3 sm:grid-cols-2">
          <BaixaEstoque
            acao={baixaEstoque.bind(null, item.id)}
            lotes={comSaldo.map((b) => ({ id: b.id, rotulo: `Lote ${b.lotNumber} · val. ${dataCurta.format(b.expiryDate)} · ${b.currentQuantity} ${item.unit}` }))}
            loteSugerido={sugerido?.id}
            pacientes={pacientes}
          />
          <EntradaLote acao={entradaLote.bind(null, item.id)} />
        </div>

        <section aria-labelledby="lotes" className="space-y-3">
          <h2 id="lotes" className="eyebrow text-muted">Lotes</h2>
          {item.batches.length === 0 ? (
            <p className="text-sm text-muted">Nenhum lote ainda. Registre a entrada do primeiro.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {item.batches.map((b) => {
                const val = situacaoValidade(b.expiryDate, hoje);
                return (
                  <li key={b.id} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                    <span className="text-sm font-medium">Lote {b.lotNumber}</span>
                    <span className={`text-sm ${val === "ok" ? "text-muted" : "font-medium text-red-700 dark:text-red-300"}`}>
                      Validade {dataCurta.format(b.expiryDate)}
                      {VALIDADE[val] ? ` (${VALIDADE[val]})` : ""} · {b.currentQuantity} de {b.initialQuantity} {item.unit}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section aria-labelledby="historico" className="space-y-3">
          <h2 id="historico" className="eyebrow text-muted">Movimentação</h2>
          {item.movements.length === 0 ? (
            <p className="text-sm text-muted">Nada registrado ainda.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {item.movements.map((m) => (
                <li key={m.id} className="flex flex-col gap-0.5 px-4 py-3">
                  <span className="text-sm font-medium">
                    {m.quantityChange > 0 ? `+${m.quantityChange}` : m.quantityChange} · Lote {m.batch.lotNumber} ·{" "}
                    {m.reason === "ENTRADA" ? "Entrada" : MOTIVOS_BAIXA[m.reason as keyof typeof MOTIVOS_BAIXA] ?? m.reason}
                  </span>
                  <span className="text-sm text-muted">
                    {dataHora.format(m.createdAt)}
                    {m.patient ? (
                      <>
                        {" · "}
                        <Link href={`/admin/pacientes/${m.patient.id}`} className="inline-flex min-h-11 items-center text-primary-ink underline">{m.patient.name}</Link>
                      </>
                    ) : null}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="editar" className="space-y-3 border-t border-border pt-6">
          <h2 id="editar" className="eyebrow text-muted">Dados do produto</h2>
          {editar === "1" ? (
            <ProdutoForm
              acao={salvarProduto.bind(null, item.id)}
              inicial={{ name: item.name, brand: item.brand ?? "", unit: item.unit, minThreshold: String(item.minThreshold) }}
              rotuloBotao="Salvar produto"
            />
          ) : (
            <Link href={`/admin/estoque/${item.id}?editar=1`} className="inline-flex min-h-11 items-center gap-2 text-sm text-primary-ink underline">
              <Pencil className="h-4 w-4" /> Editar nome, marca, unidade ou mínimo
            </Link>
          )}
        </section>
      </main>
    </div>
  );
}
