import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { db } from "@/lib/db"
import { requireStaff } from "@/lib/staff-guard"
import { VerificacaoDuasEtapas } from "./verificacao"

export const metadata: Metadata = { title: "Segurança da conta", robots: { index: false, follow: false } }

export default async function SegurancaPage() {
  // Única página do /admin aberta sem a verificação em duas etapas: é aqui que ela é ativada
  const session = await requireStaff(true)
  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { totpEnabledAt: true } })
  const ativa = !!user?.totpEnabledAt

  return (
    <main className="min-h-screen bg-background px-5 py-10 sm:px-8 sm:py-16">
      <div className="mx-auto max-w-lg space-y-8">
        {session.user.mfa && (
          <Link href="/admin" className="inline-flex min-h-11 items-center gap-2 text-xs font-medium uppercase tracking-[0.2em] text-primary-ink">
            <ArrowLeft className="h-4 w-4" /> Voltar ao painel
          </Link>
        )}

        <header className="space-y-3">
          <p className="eyebrow flex items-center gap-2">
            <ShieldCheck className="h-4 w-4" /> Segurança da conta
          </p>
          <h1 className="font-serif text-4xl font-light leading-tight">
            Verificação <span className="italic">em duas etapas</span>
          </h1>
          <p className="text-base font-light leading-relaxed text-muted">
            O sistema guarda dados de saúde das pacientes. Por isso, além da senha, a equipe entra com um código de 6 dígitos que muda a cada 30 segundos, gerado por um aplicativo no seu celular.
          </p>
        </header>

        <VerificacaoDuasEtapas ativa={ativa} />
      </div>
    </main>
  )
}
