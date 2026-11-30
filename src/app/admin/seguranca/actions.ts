"use server"

import QRCode from "qrcode"
import { db } from "@/lib/db"
import { requireStaff } from "@/lib/staff-guard"
import { EMISSOR_TOTP, cifrarSegredoTotp, decifrarSegredoTotp, gerarSegredo, linkOtpauth, verificarCodigo } from "@/lib/totp"
import { checkRateLimit } from "@/lib/rate-limit"

/*
 * Cadastro da verificação em duas etapas da equipe. Toda ação confere a sessão de novo no servidor.
 * Depois de ativar ou trocar o aplicativo, a tela encerra a sessão: a pessoa entra de novo, já com o código.
 */

export type Cadastro = { qr: string; segredo: string; link: string } | { erro: string }
export type Resultado = { ok: true } | { erro: string }

const JANELA = 15 * 60 * 1000

/** Gera um segredo novo (pendente até o primeiro código certo) e o QR code para o aplicativo. */
export async function iniciarCadastro(): Promise<Cadastro> {
  const session = await requireStaff(true)
  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { email: true, totpEnabledAt: true } })
  if (!user) return { erro: "Usuário não encontrado." }
  if (user.totpEnabledAt) return { erro: "A verificação em duas etapas já está ativa." }

  const segredo = gerarSegredo()
  await db.user.update({ where: { id: session.user.id }, data: { totpSecret: cifrarSegredoTotp(segredo), totpLastStep: null } })

  const link = linkOtpauth(segredo, user.email, EMISSOR_TOTP)
  const qr = await QRCode.toDataURL(link, {
    errorCorrectionLevel: "M",
    margin: 1,
    width: 240,
    color: { dark: "#2B1D1F", light: "#FFFFFF" },
  })
  // Em grupos de 4 para digitar à mão, se a pessoa não puder ler o QR
  // O link otpauth:// abre o aplicativo direto quando o cadastro é feito no próprio celular
  return { qr, link, segredo: segredo.match(/.{1,4}/g)?.join(" ") ?? segredo }
}

/** Confere o primeiro código do aplicativo e ativa a verificação. */
export async function confirmarCadastro(codigo: string): Promise<Resultado> {
  const session = await requireStaff(true)
  if (!(await checkRateLimit(`mfa-cadastro:${session.user.id}`, 10, JANELA))) return { erro: "Muitas tentativas. Espere 15 minutos." }

  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { totpSecret: true, totpEnabledAt: true } })
  if (!user?.totpSecret || user.totpEnabledAt) return { erro: "Comece o cadastro de novo." }

  const passo = verificarCodigo(decifrarSegredoTotp(user.totpSecret), codigo)
  if (passo === null) return { erro: "Código não confere. Confira o horário do celular e digite o código atual." }

  await db.user.update({ where: { id: session.user.id }, data: { totpEnabledAt: new Date(), totpLastStep: passo } })
  await db.auditLog.create({ data: { userId: session.user.id, action: "MFA_ENABLED" } })
  return { ok: true }
}

/** Troca de celular ou de aplicativo: pede o código atual e libera um cadastro novo no próximo login. */
export async function trocarAplicativo(codigo: string): Promise<Resultado> {
  const session = await requireStaff()
  if (!(await checkRateLimit(`mfa-troca:${session.user.id}`, 5, JANELA))) return { erro: "Muitas tentativas. Espere 15 minutos." }

  const user = await db.user.findUnique({ where: { id: session.user.id }, select: { totpSecret: true, totpEnabledAt: true, totpLastStep: true } })
  if (!user?.totpSecret || !user.totpEnabledAt) return { erro: "A verificação em duas etapas não está ativa." }

  const passo = verificarCodigo(decifrarSegredoTotp(user.totpSecret), codigo)
  if (passo === null || (user.totpLastStep !== null && passo <= user.totpLastStep)) {
    await db.auditLog.create({ data: { userId: session.user.id, action: "MFA_FAILED", details: "troca de aplicativo" } })
    return { erro: "Código não confere. Digite o código atual do aplicativo." }
  }

  await db.user.update({ where: { id: session.user.id }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null } })
  await db.auditLog.create({ data: { userId: session.user.id, action: "MFA_DISABLED", details: "troca de aplicativo" } })
  return { ok: true }
}
