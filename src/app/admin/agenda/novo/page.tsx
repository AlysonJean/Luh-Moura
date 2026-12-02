import type { Metadata } from "next";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { diaDe, diaValido } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";
import { HorarioForm } from "@/components/admin/horario-form";
import { salvarHorario } from "@/app/admin/agenda/actions";

export const metadata: Metadata = { title: "Novo horário | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function NovoHorarioPage({ searchParams }: { searchParams: Promise<{ dia?: string; paciente?: string }> }) {
  await requireStaff();
  const { dia, paciente } = await searchParams;
  const pacientes = await db.patient.findMany({ where: { inactivatedAt: null }, select: { id: true, name: true }, orderBy: { name: "asc" } });
  const diaInicial = diaValido(dia) ? dia : diaDe(new Date());
  const voltar = paciente ? `/admin/pacientes/${paciente}` : `/admin/agenda?dia=${diaInicial}`;
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar={voltar} titulo="Novo horário" />
        {pacientes.length === 0 ? (
          <p className="text-sm text-muted">Cadastre a paciente antes de agendar.</p>
        ) : (
          <HorarioForm acao={salvarHorario.bind(null, null)} pacientes={pacientes} inicial={{ dia: diaInicial, patientId: paciente ?? "" }} rotuloBotao="Agendar" />
        )}
      </main>
    </div>
  );
}
