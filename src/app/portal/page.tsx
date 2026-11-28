import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Camera, CheckCircle2, ChevronRight, Home, MessageCircle } from 'lucide-react';
import { ThemeToggle } from '@/components/theme-toggle';
import { LogoutButton } from '@/components/logout-button';
import { LogoMark } from '@/components/logo';
import { auth } from '@/lib/auth';
import { clinicWhatsappUrl } from '@/lib/clinic';
import { db } from '@/lib/db';

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Portal de Evolução | Luh Moura Estética",
  description: "Área da paciente da Luh Moura Estética Avançada, com os planos de tratamento e as sessões realizadas.",
  openGraph: {
    title: "Portal de Evolução | Luh Moura Estética",
    description: "Área da paciente da Luh Moura Estética Avançada, com os planos de tratamento e as sessões realizadas.",
  },
};

const PAYMENT_STATUS_LABELS: Record<string, string> = {
  PENDING: 'Pagamento pendente',
  PAID: 'Pago',
  PARTIAL: 'Pago parcialmente',
};

/* Mensagem neutra: nenhum dado de saúde vai no texto pré-preenchido do WhatsApp. */
const WHATSAPP_MESSAGE = 'Olá! Estou no Portal de Evolução e gostaria de falar com a equipe.';

export default async function PatientPortal() {
  const session = await auth();

  if (!session?.user) {
    redirect('/login');
  }

  const firstName = session.user.name?.trim().split(/\s+/)[0] || 'Paciente';
  const isPatient = session.user.role === 'PATIENT';

  const treatments = isPatient
    ? await db.treatmentPlan.findMany({
        where: { patientId: session.user.id },
        orderBy: { updatedAt: 'desc' },
      })
    : [];

  return (
    <div className="min-h-screen bg-background mesh-bg text-foreground font-sans pb-12">
      {/* Cabeçalho: volta ao site, marca e tema */}
      <header className="sticky top-0 z-50 flex h-20 items-center justify-between gap-3 border-b border-primary/5 bg-card/80 px-4 backdrop-blur-xl sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            href="/"
            aria-label="Voltar ao site"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 transition-colors hover:bg-primary/20"
          >
            <Home className="h-5 w-5 text-primary-ink" />
          </Link>
          <div className="flex min-w-0 items-center gap-3">
            <LogoMark className="h-11" />
            <span className="text-xs font-medium uppercase leading-tight tracking-widest text-muted">Portal de Evolução</span>
          </div>
        </div>
        <ThemeToggle />
      </header>

      <main className="mx-auto max-w-md space-y-10 px-4 py-6 sm:px-6">
        {/* Perfil */}
        <section aria-labelledby="boas-vindas" className="flex flex-col items-center space-y-6 pt-4 text-center">
          <div
            aria-hidden="true"
            className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-background bg-secondary/40 shadow-xl"
          >
            <span className="text-gradient-rose text-4xl italic tracking-tighter">LM</span>
          </div>

          <div className="space-y-1">
            <h1 id="boas-vindas" className="font-serif italic text-[length:var(--font-size-section)] font-medium tracking-tight text-foreground">
              Bem-vinda, {firstName}.
            </h1>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-primary-ink">Estética Avançada</p>
          </div>
        </section>

        {/* Tratamentos da paciente (dados reais, sempre filtrados pela sessão) */}
        {isPatient && (
          <section aria-labelledby="meus-tratamentos" className="space-y-3 sda-reveal">
            <h2 id="meus-tratamentos" className="px-2 text-xs font-medium uppercase tracking-[0.3em] text-muted">Meus tratamentos</h2>
            {treatments.length === 0 ? (
              <p className="p-5 rounded-3xl glass-card border border-primary/5 shadow-sm text-xs font-medium text-muted-foreground">
                Nenhum tratamento registrado até o momento.
              </p>
            ) : (
              <ul className="space-y-3">
                {treatments.map((treatment) => (
                  <li
                    key={treatment.id}
                    className="flex items-center justify-between gap-4 p-5 rounded-3xl glass-card border border-primary/5 shadow-sm"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground">{treatment.name}</p>
                      <p className="text-xs font-medium uppercase tracking-widest text-muted">
                        {treatment.completedSessions}/{treatment.totalSessions} sessões • {PAYMENT_STATUS_LABELS[treatment.paymentStatus] ?? treatment.paymentStatus}
                      </p>
                    </div>
                    <CheckCircle2
                      className={`h-5 w-5 shrink-0 ${
                        treatment.completedSessions >= treatment.totalSessions ? 'text-emerald-500' : 'text-border'
                      }`}
                    />
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}

        <div className="space-y-3">
          {/* Fotos de evolução: ficam no prontuário; o portal não exibe fotos */}
          <section
            aria-labelledby="fotos-de-evolucao"
            className="relative overflow-hidden rounded-[1.75rem] sm:rounded-[2.5rem] bg-[var(--lm-vinho)] p-7 sm:p-8 text-[var(--lm-porcelana)] border border-white/10 shadow-2xl shadow-black/20 sda-reveal"
          >
            <div className="relative z-10 space-y-3">
              <span aria-hidden="true" className="block h-px w-12 bg-metal" />
              <h2 id="fotos-de-evolucao" className="font-serif text-2xl font-light italic">Fotos de evolução</h2>
              <p className="max-w-[15rem] text-sm font-light leading-relaxed">
                Ficam no seu prontuário. Peça à equipe para vê-las no seu próximo atendimento.
              </p>
            </div>
            <Camera className="absolute -right-4 -bottom-4 h-32 w-32 text-white/5 rotate-12" />
          </section>

          {/* Contato com a equipe pelo WhatsApp da clínica */}
          <a
            href={clinicWhatsappUrl(WHATSAPP_MESSAGE)}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center justify-between gap-4 p-5 rounded-3xl glass-card border border-primary/5 shadow-sm hover:shadow-md transition-all sda-reveal"
          >
            <span className="flex items-center gap-4">
              <span className="h-10 w-10 shrink-0 rounded-2xl bg-secondary/20 flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-muted" />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-foreground">Falar com a equipe</span>
                <span className="text-xs text-muted">Pelo WhatsApp da clínica</span>
              </span>
            </span>
            <ChevronRight className="h-4 w-4 shrink-0 text-primary-ink group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Sair */}
        <LogoutButton />
      </main>
    </div>
  );
}
