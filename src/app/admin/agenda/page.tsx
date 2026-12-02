import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, MessageCircle, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { buttonClass } from "@/lib/ui";
import { toWhatsappDigits } from "@/lib/clinic";
import { FUSO, LOCAIS, STATUS_HORARIO, diaDe, diaValido, horaDe, inicioDoDia, mensagemConfirmacao, somarDias } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";
import { mudarSituacao } from "@/app/admin/agenda/actions";

export const metadata: Metadata = { title: "Agenda | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const COR: Record<string, string> = {
  SCHEDULED: "bg-primary",
  FOLLOW_UP: "bg-primary",
  COMPLETED: "bg-emerald-600",
  NO_SHOW: "bg-amber-600",
  CANCELED: "bg-muted",
};

export default async function AgendaPage({ searchParams }: { searchParams: Promise<{ dia?: string }> }) {
  const session = await requireStaff();
  const { dia: diaPedido } = await searchParams;
  const hoje = diaDe(new Date());
  const dia = diaValido(diaPedido) ? diaPedido : hoje;

  // Faixa de 7 dias com a contagem, para navegar com o polegar
  const faixaInicio = somarDias(dia, -3);
  const [horarios, faixa] = await Promise.all([
    db.appointment.findMany({
      where: { startsAt: { gte: inicioDoDia(dia), lt: inicioDoDia(somarDias(dia, 1)) } },
      orderBy: { startsAt: "asc" },
      include: { patient: { select: { id: true, name: true, whatsapp: true } } },
    }),
    db.appointment.findMany({
      where: { startsAt: { gte: inicioDoDia(faixaInicio), lt: inicioDoDia(somarDias(faixaInicio, 7)) }, status: { notIn: ["CANCELED"] } },
      select: { startsAt: true },
    }),
  ]);

  await db.auditLog.create({ data: { userId: session.user.id, action: "VIEW_AGENDA", details: `dia: ${dia}, horários: ${horarios.length}` } });

  const contagem = new Map<string, number>();
  for (const h of faixa) contagem.set(diaDe(h.startsAt), (contagem.get(diaDe(h.startsAt)) ?? 0) + 1);
  const dias = Array.from({ length: 7 }, (_, i) => somarDias(faixaInicio, i));
  const rotuloDia = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "long", day: "2-digit", month: "long" }).format(inicioDoDia(dia));
  const semana = new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC", weekday: "short" });

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo
          voltar="/admin"
          titulo="Agenda"
          subtitulo={rotuloDia}
          acao={
            <Link href={`/admin/agenda/novo?dia=${dia}`} className={buttonClass({ size: "sm" })}>
              <Plus className="h-4 w-4" /> Novo horário
            </Link>
          }
        />

        <nav aria-label="Dias" className="flex items-center gap-1">
          <Link href={`/admin/agenda?dia=${somarDias(dia, -7)}`} aria-label="Semana anterior" className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:text-foreground">
            <ChevronLeft className="h-5 w-5" />
          </Link>
          <ol className="grid flex-1 grid-cols-7 gap-1">
            {dias.map((d) => {
              const n = contagem.get(d) ?? 0;
              const atual = d === dia;
              return (
                <li key={d}>
                  <Link
                    href={`/admin/agenda?dia=${d}`}
                    aria-current={atual ? "date" : undefined}
                    className={`flex min-h-14 flex-col items-center justify-center rounded-xl text-xs ${atual ? "bg-primary text-primary-foreground" : d === hoje ? "border border-primary" : "bg-card"}`}
                  >
                    <span className="capitalize">{semana.format(new Date(`${d}T12:00:00Z`)).replace(".", "")}</span>
                    <span className="text-base font-medium">{d.slice(8)}</span>
                    <span className={atual ? "" : "text-muted"}>{n ? `${n}` : "·"}</span>
                  </Link>
                </li>
              );
            })}
          </ol>
          <Link href={`/admin/agenda?dia=${somarDias(dia, 7)}`} aria-label="Próxima semana" className="flex h-11 w-9 shrink-0 items-center justify-center rounded-lg text-muted hover:text-foreground">
            <ChevronRight className="h-5 w-5" />
          </Link>
        </nav>

        {dia !== hoje && (
          <p className="text-center">
            <Link href="/admin/agenda" className="inline-flex min-h-11 items-center text-sm text-primary-ink underline">Voltar para hoje</Link>
          </p>
        )}

        <Link href={`/admin/agenda/novo?dia=${dia}`} className={buttonClass({ block: true, className: "sm:hidden" })}>
          <Plus className="h-4 w-4" /> Novo horário
        </Link>

        {horarios.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">Nenhum horário neste dia.</p>
        ) : (
          <ul className="space-y-3">
            {horarios.map((h) => {
              const fim = new Date(h.startsAt.getTime() + h.durationMin * 60_000);
              const ativo = h.status === "SCHEDULED" || h.status === "FOLLOW_UP";
              const zap = `https://wa.me/${toWhatsappDigits(h.patient.whatsapp)}?text=${encodeURIComponent(mensagemConfirmacao(h.patient.name, h.startsAt, h.location === "HOME"))}`;
              return (
                <li key={h.id} className={`rounded-2xl border border-border bg-card p-4 ${ativo ? "" : "opacity-90"}`}>
                  <div className="flex items-start gap-3">
                    <span aria-hidden="true" className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${COR[h.status]}`} />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-muted">
                        {horaDe(h.startsAt)}–{horaDe(fim)} · {LOCAIS[h.location]} · {STATUS_HORARIO[h.status]}
                      </p>
                      <Link href={`/admin/pacientes/${h.patient.id}`} className="flex min-h-11 items-center truncate font-medium hover:underline">
                        {h.patient.name}
                      </Link>
                      <p className="text-sm">{h.service}</p>
                      {h.notes && <p className="mt-1 text-sm text-muted">{h.notes}</p>}
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap items-center gap-1">
                    {ativo && (
                      <a href={zap} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary-ink hover:underline">
                        <MessageCircle className="h-4 w-4" /> Confirmar no WhatsApp<span className="sr-only"> (abre em nova aba)</span>
                      </a>
                    )}
                    {ativo && (
                      <form action={mudarSituacao.bind(null, h.id, "COMPLETED")}>
                        <button type="submit" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-ink hover:underline">Atendido</button>
                      </form>
                    )}
                    {ativo && (
                      <form action={mudarSituacao.bind(null, h.id, "NO_SHOW")}>
                        <button type="submit" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-ink hover:underline">Faltou</button>
                      </form>
                    )}
                    {ativo && (
                      <form action={mudarSituacao.bind(null, h.id, "CANCELED")}>
                        <button type="submit" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-ink hover:underline">Cancelar</button>
                      </form>
                    )}
                    {!ativo && (
                      <form action={mudarSituacao.bind(null, h.id, "SCHEDULED")}>
                        <button type="submit" className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-ink hover:underline">Voltar para agendado</button>
                      </form>
                    )}
                    <Link href={`/admin/agenda/${h.id}/editar`} className="inline-flex min-h-11 items-center rounded-lg px-2 text-sm text-primary-ink hover:underline">Editar</Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </main>
    </div>
  );
}
