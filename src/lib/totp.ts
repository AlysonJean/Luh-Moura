import "server-only"
import { cifrar, decifrar } from "@/lib/totp-core"

export { gerarSegredo, linkOtpauth, passoAtual, verificarCodigo } from "@/lib/totp-core"

/*
 * A chave que cifra os segredos TOTP no banco é derivada do segredo do Auth.js (AUTH_SECRET ou NEXTAUTH_SECRET).
 * Se esse segredo for trocado, os segredos gravados deixam de abrir: cada pessoa da equipe precisa cadastrar
 * o aplicativo de novo (scripts/mfa-reset.mjs libera o cadastro).
 */
function segredoServidor(): string {
  const s = process.env.AUTH_SECRET || process.env.NEXTAUTH_SECRET
  if (!s) throw new Error("AUTH_SECRET/NEXTAUTH_SECRET ausente: não dá para cifrar o segredo da verificação em duas etapas")
  return s
}

export const cifrarSegredoTotp = (segredo: string) => cifrar(segredo, segredoServidor())
export const decifrarSegredoTotp = (pacote: string) => decifrar(pacote, segredoServidor())

export const EMISSOR_TOTP = "Luh Moura Estética"
