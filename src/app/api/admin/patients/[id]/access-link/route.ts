import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { ehEquipeVerificada } from "@/lib/staff-guard"
import { issuePatientAccessLink } from "@/lib/patient-access"

/** Gera o link de acesso ao portal de uma paciente. Só a equipe pode chamar. */
export async function POST(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()

  // Só equipe que entrou com a verificação em duas etapas (src/lib/staff-guard.ts)
  if (!ehEquipeVerificada(session)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }

  const { id } = await params
  const link = await issuePatientAccessLink(id, session.user.id)

  if (!link) {
    return NextResponse.json({ error: "Paciente não encontrada" }, { status: 404 })
  }

  return NextResponse.json(
    { whatsappLink: link.whatsappLink, expiresAt: link.expiresAt.toISOString() },
    { headers: { "Cache-Control": "no-store" } },
  )
}
