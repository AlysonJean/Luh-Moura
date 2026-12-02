import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { formatarCpf, formatarWhatsapp } from "@/lib/paciente";
import { AdminTopo } from "@/components/admin/admin-topo";
import { PacienteForm } from "@/components/admin/paciente-form";
import { atualizarPaciente } from "@/app/admin/pacientes/actions";

export const metadata: Metadata = { title: "Editar paciente | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function EditarPacientePage({ params }: { params: Promise<{ id: string }> }) {
  const session = await requireStaff();
  const { id } = await params;
  const p = await db.patient.findUnique({ where: { id } });
  if (!p) notFound();

  await db.auditLog.create({ data: { userId: session.user.id, action: "VIEW_PATIENT", resourceId: id, details: "edição" } });

  const inicial = {
    name: p.name,
    whatsapp: formatarWhatsapp(p.whatsapp),
    email: p.email ?? "",
    cpf: p.cpf ? formatarCpf(p.cpf) : "",
    birthDate: p.birthDate ? p.birthDate.toISOString().slice(0, 10) : "",
    guardianName: p.guardianName ?? "",
    guardianCpf: p.guardianCpf ? formatarCpf(p.guardianCpf) : "",
  };

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar={`/admin/pacientes/${id}`} titulo="Editar dados" subtitulo={p.name} />
        <PacienteForm acao={atualizarPaciente.bind(null, id)} inicial={inicial} rotuloBotao="Salvar alterações" />
      </main>
    </div>
  );
}
