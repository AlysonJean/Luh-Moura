import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { diaDe, horaDe } from "@/lib/gestao";
import { AdminTopo } from "@/components/admin/admin-topo";
import { HorarioForm } from "@/components/admin/horario-form";
import { salvarHorario } from "@/app/admin/agenda/actions";

export const metadata: Metadata = { title: "Editar horário | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function EditarHorarioPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaff();
  const { id } = await params;
  const h = await db.appointment.findUnique({ where: { id } });
  if (!h) notFound();
  const pacientes = await db.patient.findMany({
    where: { OR: [{ inactivatedAt: null }, { id: h.patientId }] },
    select: { id: true, name: true },
    orderBy: { name: "asc" },
  });
  const inicial = {
    patientId: h.patientId,
    dia: diaDe(h.startsAt),
    hora: horaDe(h.startsAt),
    durationMin: String(h.durationMin),
    service: h.service,
    location: h.location,
    notes: h.notes ?? "",
  };
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar={`/admin/agenda?dia=${inicial.dia}`} titulo="Editar horário" />
        <HorarioForm acao={salvarHorario.bind(null, id)} pacientes={pacientes} inicial={inicial} rotuloBotao="Salvar horário" />
      </main>
    </div>
  );
}
