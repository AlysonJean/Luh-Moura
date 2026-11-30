import type { NextAuthConfig } from "next-auth"
import type { AppRole } from "@/lib/auth-roles"

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12 // 12 horas

/** Página onde a equipe ativa a verificação em duas etapas; é a única do /admin aberta sem ela. */
export const PAGINA_MFA = "/admin/seguranca"

const ehEquipe = (role: AppRole | undefined) => role === "ADMIN" || role === "ASSISTANT"

/*
 * Configuração compartilhada pelo proxy (src/proxy.ts) e pelo src/lib/auth.ts. Não acesse o banco aqui.
 * A sessão e os callbacks jwt/session PRECISAM ficar aqui, e não só no auth.ts: o proxy monta a sessão com esta
 * configuração. Sem eles, o papel não chegava ao `authorized` (equipe e pacientes eram barradas mesmo logadas) e
 * o proxy renovava o cookie com a validade padrão do Auth.js, de 30 dias, em vez de 12 horas.
 *
 * Verificação em duas etapas obrigatória para a equipe: sem `mfa` na sessão, todo o /admin (e o /portal) leva a
 * PAGINA_MFA. A sessão só ganha `mfa` no login com o código; depois de ativar, a pessoa entra de novo.
 * As páginas e as APIs conferem isso de novo no servidor (src/lib/staff-guard.ts).
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
    maxAge: SESSION_MAX_AGE_SECONDS,
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const role = auth?.user?.role
      const mfa = auth?.user?.mfa === true
      const isOnAdmin = nextUrl.pathname.startsWith("/admin")
      const isOnPortal = nextUrl.pathname.startsWith("/portal")

      // Equipe sem a verificação em duas etapas: só a página de ativação
      if ((isOnAdmin || isOnPortal) && ehEquipe(role) && !mfa && nextUrl.pathname !== PAGINA_MFA) {
        return Response.redirect(new URL(PAGINA_MFA, nextUrl), 307)
      }

      // Área administrativa: somente equipe (ADMIN/ASSISTANT)
      if (isOnAdmin) {
        return ehEquipe(role)
      }

      // Portal da paciente: pacientes autenticadas ou equipe (suporte)
      if (isOnPortal) {
        return role === "PATIENT" || ehEquipe(role)
      }

      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: AppRole }).role
        token.mfa = (user as { mfa?: boolean }).mfa === true
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string
        session.user.role = token.role
        session.user.mfa = token.mfa === true
      }
      return session
    },
  },
  providers: [], // Providers são adicionados em auth.ts
} satisfies NextAuthConfig
