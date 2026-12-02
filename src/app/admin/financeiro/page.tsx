import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { FUSO, METODOS, diaDe, intervaloDoMes } from "@/lib/gestao";
import { STATUS_PAGAMENTO } from "@/lib/paciente";
import { AdminTopo } from "@/components/admin/admin-topo";

export const metadata: Metadata = { title: "Financeiro | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function mesVizinho(mes: string, delta: number): string {
  const [a, m] = mes.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

export default async function FinanceiroPage({ searchParams }: { searchParams: Promise<{ mes?: string }> }) {
  const session = await requireStaff();
  const { mes: mesPedido } = await searchParams;
  const mesAtual = diaDe(new Date()).slice(0, 7);
  const mes = mesPedido && intervaloDoMes(mesPedido) ? mesPedido : mesAtual;
  const { inicio, fim } = intervaloDoMes(mes)!;

  const [pagamentos, contratados, abertos] = await Promise.all([
    db.payment.findMany({ where: { paidAt: { gte: inicio, lt: fim } }, select: { amount: true, method: true } }),
    db.treatmentPlan.aggregate({ where: { createdAt: { gte: inicio, lt: fim } }, _sum: { totalAmount: true }, _count: true }),
    db.treatmentPlan.findMany({
      where: { paymentStatus: { not: "PAID" } },
      select: { id: true, name: true, totalAmount: true, paymentStatus: true, patient: { select: { id: true, name: true } }, payments: { select: { amount: true } } },
      orderBy: { createdAt: "asc" },
      take: 100,
    }),
  ]);

  await db.auditLog.create({ data: { userId: session.user.id, action: "VIEW_FINANCE", details: `mês: ${mes}` } });

  const recebido = pagamentos.reduce((s, p) => s + Number(p.amount), 0);
  const porForma = Object.entries(METODOS)
    .map(([k, rotulo]) => ({ rotulo, total: pagamentos.filter((p) => p.method === k).reduce((s, p) => s + Number(p.amount), 0) }))
    .filter((f) => f.total > 0);
  const pendentes = abertos
    .map((t) => ({ ...t, falta: Number(t.totalAmount) - t.payments.reduce((s, p) => s + Number(p.amount), 0) }))
    .filter((t) => t.falta > 0.004);
  const aReceber = pendentes.reduce((s, t) => s + t.falta, 0);
  const mesExtenso = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, month: "long", year: "numeric" }).format(new Date(inicio.getTime() + 86_400_000));
  const rotuloMes = mesExtenso.charAt(0).toUpperCase() + mesExtenso.slice(1);

  const cartoes = [
    { rotulo: "Recebido no mês", valor: reais.format(recebido), dica: `${pagamentos.length} pagamento(s)` },
    { rotulo: "Contratado no mês", valor: reais.format(Number(contratados._sum.totalAmount ?? 0)), dica: `${contratados._count} plano(s) novo(s)` },
    { rotulo: "A receber (todos os meses)", valor: reais.format(aReceber), dica: `${pendentes.length} plano(s) em aberto` },
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar="/admin" titulo="Financeiro" subtitulo="A partir dos planos e dos pagamentos registrados nas fichas" />

        <nav aria-label="Mês" className="flex items-center justify-between rounded-2xl border border-border bg-card px-1">
          <Link href={`/admin/financeiro?mes=${mesVizinho(mes, -1)}`} aria-label="Mês anterior" className="flex h-12 w-12 items-center justify-center text-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <span className="font-medium">{rotuloMes}</span>
          <Link href={`/admin/financeiro?mes=${mesVizinho(mes, 1)}`} aria-label="Próximo mês" className="flex h-12 w-12 items-center justify-center text-muted hover:text-foreground">
            <ChevronRight className="h-5 w-5" />
          </Link>
        </nav>

        <section className="grid gap-3 sm:grid-cols-3">
          {cartoes.map((c) => (
            <div key={c.rotulo} className="rounded-2xl border border-border bg-card p-4">
              <p className="text-sm text-muted">{c.rotulo}</p>
              <p className="mt-1 text-2xl font-medium">{c.valor}</p>
              <p className="text-sm text-muted">{c.dica}</p>
            </div>
          ))}
        </section>

        {porForma.length > 0 && (
          <section aria-labelledby="formas" className="space-y-3">
            <h2 id="formas" className="eyebrow text-muted">Recebido por forma</h2>
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {porForma.map((f) => (
                <li key={f.rotulo} className="flex items-center justify-between px-4 py-3 text-sm">
                  <span>{f.rotulo}</span>
                  <span className="font-medium">{reais.format(f.total)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-labelledby="aberto" className="space-y-3">
          <h2 id="aberto" className="eyebrow text-muted">Em aberto</h2>
          {pendentes.length === 0 ? (
            <p className="text-sm text-muted">Nenhum plano com valor a receber.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {pendentes.map((t) => (
                <li key={t.id}>
                  <Link href={`/admin/pacientes/${t.patient.id}`} className="flex min-h-16 items-center justify-between gap-3 px-4 py-3 hover:bg-secondary/50">
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{t.patient.name}</span>
                      <span className="block truncate text-sm text-muted">{t.name} · {STATUS_PAGAMENTO[t.paymentStatus]}</span>
                    </span>
                    <span className="shrink-0 text-sm font-medium">{reais.format(t.falta)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="text-sm text-muted">
          Este painel é gerencial. Nota fiscal e impostos seguem com o contador; guarde os comprovantes por pelo menos 5 anos (CTN, arts. 173 e 195).
        </p>
      </main>
    </div>
  );
}
