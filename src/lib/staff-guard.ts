import "server-only"
import { cache } from "react"
import { redirect } from "next/navigation"
import { auth } from "@/lib/auth"

/*
 * Confere no servidor se quem pede a página é da equipe (ADMIN ou ASSISTANT); se não for, manda para o login.
 * Toda página do /admin chama `await requireStaff()` na primeira linha, antes de qualquer consulta ao banco.
 *
 * O proxy (src/proxy.ts) já barra o /admin, mas não pode ser a única barreira: falhas que pulam o proxy existem
 * (ex.: GHSA-6gpp-xcg3-4w24, de 2026) e a Vercel decodifica caminhos como /%61dmin antes de escolher a função.
 * Não faça esta checagem num layout: o layout não roda de novo quando a pessoa navega entre as páginas.
 */
export const requireStaff = cache(async () => {
  const session = await auth()
  const role = session?.user?.role

  if (!session?.user || (role !== "ADMIN" && role !== "ASSISTANT")) {
    redirect("/login")
  }

  return session
})
