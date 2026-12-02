import React from 'react';
import { ImageAnnotator } from '@/components/image-annotator';
import { EvolutionPatientPicker } from '@/components/evolution-patient-picker';
import { PatientAccessLinkButton } from '@/components/patient-access-link-button';
import { ChevronLeft } from 'lucide-react';
import Link from 'next/link';
import { db } from '@/lib/db';
import { requireStaff } from '@/lib/staff-guard';

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Evolução com foto | Luh Moura Estética",
  robots: { index: false, follow: false },
};



export const dynamic = 'force-dynamic';

export default async function EvolutionPage({
  searchParams,
}: {
  searchParams: Promise<{ patientId?: string }>;
}) {
  await requireStaff();

  const { patientId } = await searchParams;

  const patients = await db.patient.findMany({
    where: { inactivatedAt: null },
    select: { id: true, name: true },
    orderBy: { name: 'asc' },
  });

  const selectedPatient = patientId ? patients.find((p) => p.id === patientId) : undefined;

  return (
    <div className="min-h-screen bg-background p-4 sm:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <header className="flex items-center gap-4">
          <Link
            href="/admin"
            aria-label="Voltar ao painel"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary border border-border hover:bg-secondary/80 transition-all active:scale-95"
          >
            <ChevronLeft className="h-6 w-6 text-primary-ink" />
          </Link>
          <div>
            <h1 className="font-serif text-2xl font-light leading-tight sm:text-3xl">Evolução com foto</h1>
            <p className="text-sm text-muted">Foto, marcações e procedimento, direto no prontuário</p>
          </div>
        </header>

        <EvolutionPatientPicker patients={patients} selectedId={patientId} />

        {selectedPatient && (
          <Link href={`/admin/pacientes/${selectedPatient.id}`} className="inline-flex min-h-11 items-center text-sm text-primary-ink underline">
            Abrir a ficha de {selectedPatient.name.split(" ")[0]}
          </Link>
        )}

        {selectedPatient && (
          <PatientAccessLinkButton
            key={selectedPatient.id}
            patientId={selectedPatient.id}
            patientName={selectedPatient.name}
          />
        )}

        {selectedPatient ? (
          <section className="animate-in fade-in slide-in-from-bottom-4 duration-700">
            <ImageAnnotator patientId={selectedPatient.id} patientName={selectedPatient.name} />
          </section>
        ) : (
          <p className="text-center text-sm text-muted-foreground py-12">
            {patients.length === 0 ? (
              <>Nenhuma paciente cadastrada ainda. <Link href="/admin/pacientes/nova" className="text-primary-ink underline">Cadastrar a primeira</Link>.</>
            ) : (
              'Escolha a paciente acima para registrar a evolução.'
            )}
          </p>
        )}

      </div>
    </div>
  );
}
