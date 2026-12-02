import type { Metadata } from "next";
import { requireStaff } from "@/lib/staff-guard";
import { AdminTopo } from "@/components/admin/admin-topo";
import { PacienteForm } from "@/components/admin/paciente-form";
import { criarPaciente } from "@/app/admin/pacientes/actions";

export const metadata: Metadata = { title: "Nova paciente | Luh Moura Estética", robots: { index: false, follow: false } };

export default async function NovaPacientePage() {
  await requireStaff();
  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo voltar="/admin/pacientes" titulo="Nova paciente" subtitulo="Os dados ficam no sistema da clínica, em São Paulo." />
        <PacienteForm acao={criarPaciente} rotuloBotao="Cadastrar paciente" />
      </main>
    </div>
  );
}
