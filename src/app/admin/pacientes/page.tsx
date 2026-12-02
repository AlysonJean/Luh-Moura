import Link from "next/link";
import type { Metadata } from "next";
import { ChevronRight, Plus, Search } from "lucide-react";
import { db } from "@/lib/db";
import { requireStaff } from "@/lib/staff-guard";
import { buttonClass } from "@/lib/ui";
import { formatarWhatsapp, idadeEm } from "@/lib/paciente";
import { AdminTopo } from "@/components/admin/admin-topo";

export const metadata: Metadata = { title: "Pacientes | Luh Moura Estética", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const LIMITE = 50;

export default async function PacientesPage({ searchParams }: { searchParams: Promise<{ q?: string; inativas?: string }> }) {
  const session = await requireStaff();
  const { q = "", inativas } = await searchParams;
  const busca = q.trim().slice(0, 80);
  const digitos = busca.replace(/\D/g, "");
  const verInativas = inativas === "1";

  const pacientes = await db.patient.findMany({
    where: {
      inactivatedAt: verInativas ? { not: null } : null,
      ...(busca
        ? {
            OR: [
              { name: { contains: busca, mode: "insensitive" as const } },
              ...(digitos.length >= 4 ? [{ whatsapp: { contains: digitos } }, { cpf: { contains: digitos } }] : []),
            ],
          }
        : {}),
    },
    select: { id: true, name: true, whatsapp: true, birthDate: true, inactivatedAt: true },
    orderBy: { name: "asc" },
    take: LIMITE + 1,
  });

  // Leitura de dados de paciente pela equipe também fica registrada (só a contagem, nunca o termo buscado)
  await db.auditLog.create({
    data: { userId: session.user.id, action: "LIST_PATIENTS", details: `resultados: ${Math.min(pacientes.length, LIMITE)}${verInativas ? ", inativas" : ""}` },
  });

  const hoje = new Date();
  const mais = pacientes.length > LIMITE;

  return (
    <div className="min-h-screen bg-background">
      <main className="mx-auto max-w-3xl space-y-6 p-4 pb-28 sm:p-8">
        <AdminTopo
          voltar="/admin"
          titulo="Pacientes"
          subtitulo={verInativas ? "Inativas: o prontuário continua guardado" : "Cadastro e ficha de cada paciente"}
          acao={
            <Link href="/admin/pacientes/nova" className={buttonClass({ size: "sm" })}>
              <Plus className="h-4 w-4" /> Nova paciente
            </Link>
          }
        />

        <Link href="/admin/pacientes/nova" className={buttonClass({ block: true, className: "sm:hidden" })}>
          <Plus className="h-4 w-4" /> Nova paciente
        </Link>

        <form role="search" className="flex gap-2">
          {verInativas && <input type="hidden" name="inativas" value="1" />}
          <label className="sr-only" htmlFor="q">Buscar por nome, WhatsApp ou CPF</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={busca}
            placeholder="Nome, WhatsApp ou CPF"
            autoComplete="off"
            className="min-h-12 min-w-0 flex-1 rounded-xl border border-border bg-card px-4 text-base outline-none focus:border-primary sm:text-sm"
          />
          <button type="submit" aria-label="Buscar" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Search className="h-5 w-5" />
          </button>
        </form>

        {pacientes.length === 0 ? (
          <p className="py-12 text-center text-sm text-muted">
            {busca ? "Nenhuma paciente encontrada." : verInativas ? "Nenhuma paciente inativa." : "Nenhuma paciente cadastrada ainda."}
          </p>
        ) : (
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {pacientes.slice(0, LIMITE).map((p) => (
              <li key={p.id}>
                <Link href={`/admin/pacientes/${p.id}`} className="flex min-h-16 items-center gap-3 px-4 py-3 transition-colors hover:bg-secondary/50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{p.name}</p>
                    <p className="text-sm text-muted">
                      {formatarWhatsapp(p.whatsapp)}
                      {p.birthDate ? ` · ${idadeEm(p.birthDate, hoje)} anos` : ""}
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" />
                </Link>
              </li>
            ))}
          </ul>
        )}

        {mais && <p className="text-center text-sm text-muted">Mostrando as primeiras {LIMITE}. Use a busca para achar as outras.</p>}

        <p className="text-center">
          <Link href={verInativas ? "/admin/pacientes" : "/admin/pacientes?inativas=1"} className="inline-flex min-h-11 items-center text-sm text-primary-ink underline">
            {verInativas ? "Ver pacientes ativas" : "Ver pacientes inativas"}
          </Link>
        </p>
      </main>
    </div>
  );
}
