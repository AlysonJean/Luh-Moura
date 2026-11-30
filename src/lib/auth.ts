import NextAuth, { CredentialsSignin } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { authConfig } from "@/lib/auth.config"
import { generateToken, hashPassword, hashToken, verifyPassword } from "@/lib/crypto"
import { checkRateLimit, getClientIp } from "@/lib/rate-limit"
import type { AppRole } from "@/lib/auth-roles"

const RATE_WINDOW_MS = 15 * 60 * 1000 // 15 minutos

// Hash descartável para gastar o mesmo tempo quando o e-mail não existe (não revela quem é da equipe).
let dummyPasswordHash: string | undefined

/** Senha certa, falta o código do aplicativo autenticador: a tela de login pede o código. */
class CodigoNecessario extends CredentialsSignin {
  code = "mfa_required"
}
/** Código de 6 dígitos errado, vencido ou já usado. */
class CodigoInvalido extends CredentialsSignin {
  code = "mfa_invalid"
}

// Sessão de 12 h, página de login e callbacks vêm do authConfig, o mesmo que o proxy usa.
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "Acesso",
      credentials: {
        identifier: { label: "E-mail", type: "text" },
        token: { label: "Código de acesso", type: "text" },
        password: { label: "Senha", type: "password" },
        code: { label: "Código do aplicativo autenticador", type: "text" },
      },
      async authorize(credentials, request) {
        const { db } = await import("@/lib/db")
        const ip = getClientIp(request)

        // 1. Paciente: link de acesso de uso único, gerado pela equipe e enviado por WhatsApp
        //    (src/lib/patient-access.ts). O token sozinho identifica a paciente.
        const token = typeof credentials?.token === "string" ? credentials.token : ""
        if (token) {
          if (!(await checkRateLimit(`token:${ip}`, 10, RATE_WINDOW_MS))) return null

          const loginToken = await db.loginToken.findUnique({
            where: { tokenHash: hashToken(token) },
            include: { patient: true },
          })

          if (!loginToken || loginToken.usedAt || loginToken.expiresAt <= new Date()) return null

          // Marca como usado de forma atômica: se o link for aberto duas vezes ao mesmo tempo, só uma entra.
          const { count } = await db.loginToken.updateMany({
            where: { id: loginToken.id, usedAt: null },
            data: { usedAt: new Date() },
          })
          if (count !== 1) return null

          return {
            id: loginToken.patient.id,
            name: loginToken.patient.name,
            email: loginToken.patient.email || "",
            role: "PATIENT" satisfies AppRole,
            mfa: false,
          }
        }

        // 2. Equipe (ADMIN/ASSISTANT): e-mail + senha e, com a verificação em duas etapas ativa, o código de 6 dígitos
        const identifier = typeof credentials?.identifier === "string" ? credentials.identifier.trim() : ""
        const password = typeof credentials?.password === "string" ? credentials.password : ""
        const codigo = typeof credentials?.code === "string" ? credentials.code.trim() : ""
        if (!identifier || !password) return null

        if (
          !(await checkRateLimit(`pwd:${ip}:${identifier}`, 5, RATE_WINDOW_MS)) ||
          !(await checkRateLimit(`pwd-ip:${ip}`, 20, RATE_WINDOW_MS))
        ) {
          return null
        }

        const user = await db.user.findUnique({ where: { email: identifier } })

        if (!user?.passwordHash) {
          verifyPassword(password, (dummyPasswordHash ??= hashPassword(generateToken())))
          return null
        }

        if (!verifyPassword(password, user.passwordHash)) {
          await db.auditLog.create({ data: { userId: user.id, action: "LOGIN_FAILED", details: `ip=${ip}` } })
          return null
        }

        // Verificação em duas etapas: só depois da senha certa, para não revelar quem tem o recurso ativo
        let mfa = false
        if (user.totpEnabledAt && user.totpSecret) {
          if (!codigo) throw new CodigoNecessario()
          if (!(await checkRateLimit(`mfa:${user.id}`, 5, RATE_WINDOW_MS))) throw new CodigoInvalido()

          const { decifrarSegredoTotp, verificarCodigo } = await import("@/lib/totp")
          const passo = verificarCodigo(decifrarSegredoTotp(user.totpSecret), codigo)
          // Grava o passo de forma atômica: o mesmo código não entra duas vezes, nem em duas abas ao mesmo tempo
          const aceito =
            passo !== null &&
            (
              await db.user.updateMany({
                where: { id: user.id, OR: [{ totpLastStep: null }, { totpLastStep: { lt: passo } }] },
                data: { totpLastStep: passo },
              })
            ).count === 1

          if (!aceito) {
            await db.auditLog.create({ data: { userId: user.id, action: "MFA_FAILED", details: `ip=${ip}` } })
            throw new CodigoInvalido()
          }
          mfa = true
        }

        await db.auditLog.create({ data: { userId: user.id, action: mfa ? "LOGIN_MFA" : "LOGIN" } })

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as AppRole,
          mfa,
        }
      },
    }),
  ],
})
