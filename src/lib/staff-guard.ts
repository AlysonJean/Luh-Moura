import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import type { Session } from "next-auth"
import { auth } from "@/lib/auth"
import { PAGINA_MFA } from "@/lib/auth.config"

/*
 * Confere no servidor se quem pede a página é da equipe (ADMIN ou ASSISTANT); se não for, manda para o login.
 * Toda página do /admin chama `await requireStaff()` na primeira linha, antes de qualquer consulta ao banco.
 *
 * O proxy (src/proxy.ts) já barra o /admin, mas não pode ser a única barreira: falhas que pulam o proxy existem
 * (ex.: GHSA-6gpp-xcg3-4w24, de 2026) e a Vercel decodifica caminhos como /%61dmin antes de escolher a função.
 * Não faça esta checagem num layout: o layout não roda de novo quando a pessoa navega entre as páginas.
 *
 * A verificação em duas etapas é obrigatória para a equipe: sem ela, a pessoa vai para PAGINA_MFA.
 * Só a própria PAGINA_MFA chama `requireStaff(true)`, que dispensa o código.
 */
export const requireStaff = cache(async (semMfa: boolean = false) => {
  const session = await auth()
  const role = session?.user?.role

  if (!session?.user || (role !== "ADMIN" && role !== "ASSISTANT")) {
    redirect("/login")
  }
  if (!semMfa && !session.user.mfa) {
    redirect(PAGINA_MFA)
  }

  return session
})

/** Para as rotas de API: equipe que entrou com a verificação em duas etapas. */
export function ehEquipeVerificada(session: Session | null): session is Session {
  const role = session?.user?.role
  return !!session?.user && (role === "ADMIN" || role === "ASSISTANT") && session.user.mfa === true
}
