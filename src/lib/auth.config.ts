import type { NextAuthConfig } from "next-auth"
import type { AppRole } from "@/lib/auth-roles"

export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 12 // 12 horas

/*
 * Configuração compartilhada pelo proxy (src/proxy.ts) e pelo src/lib/auth.ts. Não acesse o banco aqui.
 * A sessão e os callbacks jwt/session PRECISAM ficar aqui, e não só no auth.ts: o proxy monta a sessão com esta
 * configuração. Sem eles, o papel não chegava ao `authorized` (equipe e pacientes eram barradas mesmo logadas) e
 * o proxy renovava o cookie com a validade padrão do Auth.js, de 30 dias, em vez de 12 horas.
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
      const isOnAdmin = nextUrl.pathname.startsWith("/admin")
      const isOnPortal = nextUrl.pathname.startsWith("/portal")

      // Área administrativa: somente equipe (ADMIN/ASSISTANT)
      if (isOnAdmin) {
        return role === "ADMIN" || role === "ASSISTANT"
      }

      // Portal da paciente: pacientes autenticadas ou equipe (suporte)
      if (isOnPortal) {
        return role === "PATIENT" || role === "ADMIN" || role === "ASSISTANT"
      }

      return true
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: AppRole }).role
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub as string
        session.user.role = token.role
      }
      return session
    },
  },
  providers: [], // Providers são adicionados em auth.ts
} satisfies NextAuthConfig
