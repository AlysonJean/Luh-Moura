import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalendarPlus, Camera, CheckCircle2, Pencil, Plus } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { buttonClass } from "@/lib/ui";
import { STATUS_PAGAMENTO, formatarCpf, formatarWhatsapp, idadeEm } from "@/lib/paciente";
import { LOCAIS, METODOS, MOTIVOS_BAIXA, STATUS_HORARIO, diaDe, horaDe } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";
import { EditarPlano, FotoSobDemanda, NovoPlano, RegistrarPagamento } from "@/components/admin/paciente-acoes-cliente";
import { PatientAccessLinkButton } from "@/components/patient-access-link-button";
import { alternarAtiva, atualizarPlano, criarPlano, registrarPagamento, registrarSessao } from "@/app/admin/pacientes/actions";

export const metadata: Metadata = { title: "Ficha da paciente | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const dataCurta = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "America/Sao_Paulo" });
const dataNasc = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeZone: "UTC" });

export default async function FichaPacientePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaff();
  const { id } = await params;

  const p = await db.patient.findUnique({
    where: { id },
    include: {
      treatmentPlans: { orderBy: { createdAt: "desc" }, include: { payments: { orderBy: { paidAt: "desc" } } } },
      appointments: {
        where: { startsAt: { gte: new Date(new Date().getTime() - 2 * 3_600_000) }, status: { in: ["SCHEDULED", "FOLLOW_UP"] } },
        orderBy: { startsAt: "asc" },
        take: 5,
      },
      stockMovements: {
        where: { quantityChange: { lt: 0 } },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: { item: { select: { name: true, brand: true } }, batch: { select: { lotNumber: true, expiryDate: true } } },
      },
      records: {
        orderBy: { createdAt: "desc" },
        take: 50,
        select: { id: true, procedureName: true, createdAt: true, photo: { select: { id: true } } },
      },
    },
  });
  if (!p) notFound();

  await db.auditLog.create({ data: { userId: session.user.id, action: "VIEW_PATIENT", resourceId: id } });

  const hoje = new Date();
  const idade = p.birthDate ? idadeEm(p.birthDate, hoje) : null;
  const inativa = !!p.inactivatedAt;

  const dados: [string, string][] = [
    ["WhatsApp", formatarWhatsapp(p.whatsapp)],
    ...(p.email ? [["E-mail", p.email] as [string, string]] : []),
    ...(p.cpf ? [["CPF", formatarCpf(p.cpf)] as [string, string]] : []),
    ...(p.birthDate ? [["Nascimento", `${dataNasc.format(p.birthDate)} (${idade} anos)`] as [string, string]] : []),
    ...(p.guardianName ? [["Responsável legal", p.guardianName + (p.guardianCpf ? `, CPF ${formatarCpf(p.guardianCpf)}` : "")] as [string, string]] : []),
    ["Cadastro", dataCurta.format(p.createdAt)],
  ];

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-8 p-4 pb-28 sm:p-8">
        <AdminTopo voltar="/admin/pacientes" titulo={p.name} subtitulo={inativa ? `Inativa desde ${dataCurta.format(p.inactivatedAt!)}` : "Ficha da paciente"} />

        {idade !== null && idade < 18 && !p.guardianName && (
          <p role="alert" className="rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
            Menor de idade sem responsável legal cadastrado. Edite os dados e informe o responsável (LGPD, art. 14).
          </p>
        )}

        {/* Ações principais: no celular, uma por linha, com o polegar */}
        {!inativa && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Link href={`/admin/evolution?patientId=${p.id}`} className={buttonClass({ block: true, className: "sm:w-full" })}>
              <Camera className="h-4 w-4" /> Nova evolução com foto
            </Link>
            <Link href={`/admin/pacientes/${p.id}/editar`} className={buttonClass({ variant: "outline", block: true, className: "sm:w-full" })}>
              <Pencil className="h-4 w-4" /> Editar dados
            </Link>
          </div>
        )}

        <section aria-labelledby="dados" className="space-y-3">
          <h2 id="dados" className="eyebrow text-muted">Dados</h2>
          <dl className="divide-y divide-border rounded-2xl border border-border bg-card">
            {dados.map(([rotulo, valor]) => (
              <div key={rotulo} className="flex flex-col gap-0.5 px-4 py-3 sm:flex-row sm:gap-4">
                <dt className="text-sm text-muted sm:w-40 sm:shrink-0">{rotulo}</dt>
                <dd className="break-words text-sm font-medium">{valor}</dd>
              </div>
            ))}
          </dl>
        </section>

        {!inativa && <PatientAccessLinkButton patientId={p.id} patientName={p.name} />}

        <section aria-labelledby="horarios" className="space-y-3">
          <h2 id="horarios" className="eyebrow text-muted">Próximos horários</h2>
          {p.appointments.length === 0 ? (
            <p className="text-sm text-muted">Nenhum horário marcado.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {p.appointments.map((a) => (
                <li key={a.id}>
                  <Link href={`/admin/agenda?dia=${diaDe(a.startsAt)}`} className="flex min-h-14 flex-col justify-center gap-0.5 px-4 py-3 hover:bg-secondary/50 sm:flex-row sm:items-center sm:justify-between">
                    <span className="min-w-0 truncate text-sm font-medium">{a.service}</span>
                    <span className="text-sm text-muted">
                      {dataCurta.format(a.startsAt)} {horaDe(a.startsAt)} · {LOCAIS[a.location]} · {STATUS_HORARIO[a.status]}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          {!inativa && (
            <Link href={`/admin/agenda/novo?paciente=${p.id}`} className={buttonClass({ variant: "outline", block: true })}>
              <CalendarPlus className="h-4 w-4" /> Agendar horário
            </Link>
          )}
        </section>

        <section aria-labelledby="planos" className="space-y-3">
          <h2 id="planos" className="eyebrow text-muted">Planos de tratamento</h2>
          {p.treatmentPlans.length === 0 && <p className="text-sm text-muted">Nenhum plano ainda.</p>}
          <ul className="space-y-3">
            {p.treatmentPlans.map((t) => {
              const completo = t.completedSessions >= t.totalSessions;
              const pct = Math.round((t.completedSessions / t.totalSessions) * 100);
              const pago = t.payments.reduce((soma, pg) => soma + Number(pg.amount), 0);
              const falta = Math.max(0, Number(t.totalAmount) - pago);
              return (
                <li key={t.id} className="rounded-2xl border border-border bg-card p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-medium">{t.name}</p>
                    <p className="shrink-0 text-sm font-medium">{reais.format(Number(t.totalAmount))}</p>
                  </div>
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuemin={0} aria-valuemax={t.totalSessions} aria-valuenow={t.completedSessions} aria-label="Sessões feitas">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </div>
                  <p className="mt-2 text-sm text-muted">
                    {t.completedSessions} de {t.totalSessions} sessões · {STATUS_PAGAMENTO[t.paymentStatus]}: {reais.format(pago)} pagos
                    {falta > 0 ? `, faltam ${reais.format(falta)}` : ""}
                  </p>
                  {t.payments.length > 0 && (
                    <ul className="mt-2 space-y-0.5 text-sm text-muted">
                      {t.payments.map((pg) => (
                        <li key={pg.id}>
                          {dataNasc.format(pg.paidAt)} · {METODOS[pg.method]} · {reais.format(Number(pg.amount))}
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {!inativa && !completo && (
                      <form action={registrarSessao.bind(null, t.id)}>
                        <button type="submit" className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary-ink hover:underline">
                          <Plus className="h-4 w-4" /> Registrar sessão feita
                        </button>
                      </form>
                    )}
                    {!inativa && falta > 0 && (
                      <RegistrarPagamento acao={registrarPagamento.bind(null, t.id)} prefixo={`pg-${t.id}`} sugestao={falta.toFixed(2).replace(".", ",")} />
                    )}
                    {completo && (
                      <span className="inline-flex min-h-11 items-center gap-2 px-2 text-sm text-muted">
                        <CheckCircle2 className="h-4 w-4" /> Plano concluído
                      </span>
                    )}
                    {!inativa && (
                      <EditarPlano
                        acao={atualizarPlano.bind(null, t.id)}
                        prefixo={`plano-${t.id}`}
                        inicial={{
                          name: t.name,
                          totalSessions: String(t.totalSessions),
                          completedSessions: String(t.completedSessions),
                          totalAmount: Number(t.totalAmount).toFixed(2).replace(".", ","),
                        }}
                      />
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
          {!inativa && <NovoPlano acao={criarPlano.bind(null, p.id)} />}
        </section>

        <section aria-labelledby="evolucoes" className="space-y-3">
          <h2 id="evolucoes" className="eyebrow text-muted">Evoluções</h2>
          {p.records.length === 0 ? (
            <p className="text-sm text-muted">Nenhum registro ainda.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {p.records.map((r) => (
                <li key={r.id} className="px-4 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="min-w-0 truncate text-sm font-medium">{r.procedureName}</p>
                    <p className="shrink-0 text-sm text-muted">{dataCurta.format(r.createdAt)}</p>
                  </div>
                  {r.photo && <FotoSobDemanda registroId={r.id} descricao={`Foto clínica: ${r.procedureName}`} />}
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="produtos" className="space-y-3">
          <h2 id="produtos" className="eyebrow text-muted">Produtos usados (rastreabilidade)</h2>
          {p.stockMovements.length === 0 ? (
            <p className="text-sm text-muted">Nenhum produto registrado. A baixa de estoque com uso em paciente aparece aqui.</p>
          ) : (
            <ul className="divide-y divide-border rounded-2xl border border-border bg-card">
              {p.stockMovements.map((mv) => (
                <li key={mv.id} className="flex flex-col gap-0.5 px-4 py-3">
                  <span className="text-sm font-medium">
                    {mv.item.name}
                    {mv.item.brand ? ` (${mv.item.brand})` : ""} · {Math.abs(mv.quantityChange)}
                  </span>
                  <span className="text-sm text-muted">
                    Lote {mv.batch.lotNumber}, validade {dataNasc.format(mv.batch.expiryDate)} · {dataCurta.format(mv.createdAt)} · {MOTIVOS_BAIXA[mv.reason as keyof typeof MOTIVOS_BAIXA] ?? mv.reason}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby="situacao" className="space-y-3 border-t border-border pt-6">
          <h2 id="situacao" className="eyebrow text-muted">Situação do cadastro</h2>
          <p className="text-sm text-muted">
            {inativa
              ? "A paciente está inativa: não aparece nas listas e não recebe link do portal. O prontuário continua guardado."
              : "Inativar tira a paciente das listas. Nada é apagado: o prontuário fica guardado por no mínimo 20 anos (Lei 13.787/2018)."}
          </p>
          <form action={alternarAtiva.bind(null, p.id, inativa)}>
            <button type="submit" className={buttonClass({ variant: "outline", block: true })}>
              {inativa ? "Reativar paciente" : "Inativar paciente"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
