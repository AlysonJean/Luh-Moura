/*
 * Regras do cadastro de pacientes e de planos de tratamento, sem dependência do Next nem do banco
 * (os testes em tests/paciente.test.mjs importam este arquivo direto).
 *
 * Minimização (LGPD, art. 6º, III): só nome e WhatsApp são obrigatórios. CPF, e-mail e nascimento entram quando a
 * paciente informa. Menor de 18 anos exige o nome do responsável legal (art. 14; Código Civil, art. 1.634, VII).
 */

export type Erros<C extends string> = Partial<Record<C, string>>

const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "")

/** WhatsApp do Brasil em E.164 (+55 DDD número). Aceita com ou sem 55, com ou sem máscara. */
export function normalizarWhatsapp(entrada: unknown): string | null {
  let d = texto(entrada).replace(/\D/g, "")
  if (d.length === 10 || d.length === 11) d = "55" + d
  if (!/^55[1-9][1-9]\d{8,9}$/.test(d)) return null
  // Celular tem 9 dígitos começando por 9; fixo tem 8 dígitos começando por 2 a 5
  const numero = d.slice(4)
  if (numero.length === 9 && numero[0] !== "9") return null
  if (numero.length === 8 && !/^[2-5]/.test(numero)) return null
  return "+" + d
}

/** (31) 98553-7919 a partir do E.164. */
export function formatarWhatsapp(e164: string): string {
  const d = e164.replace(/\D/g, "").replace(/^55/, "")
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return e164
}

/** CPF só com dígitos, se os dígitos verificadores conferem; senão null. */
export function validarCpf(entrada: unknown): string | null {
  const d = texto(entrada).replace(/\D/g, "")
  if (d.length !== 11 || /^(\d)\1{10}$/.test(d)) return null
  const dv = (base: string) => {
    let soma = 0
    for (let i = 0; i < base.length; i++) soma += Number(base[i]) * (base.length + 1 - i)
    const resto = (soma * 10) % 11
    return resto === 10 ? 0 : resto
  }
  if (dv(d.slice(0, 9)) !== Number(d[9]) || dv(d.slice(0, 10)) !== Number(d[10])) return null
  return d
}

export function formatarCpf(d: string): string {
  return d.length === 11 ? `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}` : d
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Data AAAA-MM-DD do campo date. Guarda ao meio-dia UTC, para o fuso não mudar o dia. */
export function lerData(entrada: unknown): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto(entrada))
  if (!m) return null
  const data = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12))
  if (data.getUTCMonth() !== Number(m[2]) - 1) return null // 31/02 e afins
  return data
}

export function idadeEm(nascimento: Date, hoje: Date): number {
  let idade = hoje.getUTCFullYear() - nascimento.getUTCFullYear()
  const m = hoje.getUTCMonth() - nascimento.getUTCMonth()
  if (m < 0 || (m === 0 && hoje.getUTCDate() < nascimento.getUTCDate())) idade--
  return idade
}

export type DadosPaciente = {
  name: string
  whatsapp: string
  email: string | null
  cpf: string | null
  birthDate: Date | null
  guardianName: string | null
  guardianCpf: string | null
}

type CampoPaciente = keyof DadosPaciente

export function lerDadosPaciente(
  entrada: Record<string, unknown>,
  hoje: Date = new Date(),
): { ok: true; dados: DadosPaciente } | { ok: false; erros: Erros<CampoPaciente> } {
  const erros: Erros<CampoPaciente> = {}

  const name = texto(entrada.name).replace(/\s+/g, " ")
  if (name.length < 3) erros.name = "Escreva o nome completo."
  else if (name.length > 120) erros.name = "Nome longo demais (máximo de 120 caracteres)."

  const whatsapp = normalizarWhatsapp(entrada.whatsapp)
  if (!whatsapp) erros.whatsapp = "WhatsApp inválido. Use DDD e número, como (31) 98553-7919."

  const emailBruto = texto(entrada.email).toLowerCase()
  const email = emailBruto || null
  if (email && (!EMAIL.test(email) || email.length > 160)) erros.email = "E-mail inválido."

  const cpfBruto = texto(entrada.cpf)
  const cpf = cpfBruto ? validarCpf(cpfBruto) : null
  if (cpfBruto && !cpf) erros.cpf = "CPF inválido. Confira os números."

  const nascBruto = texto(entrada.birthDate)
  const birthDate = nascBruto ? lerData(nascBruto) : null
  if (nascBruto && !birthDate) erros.birthDate = "Data inválida."
  else if (birthDate && (birthDate > hoje || birthDate.getUTCFullYear() < 1900)) erros.birthDate = "Data de nascimento fora do possível."

  const guardianName = texto(entrada.guardianName).replace(/\s+/g, " ") || null
  const guardianCpfBruto = texto(entrada.guardianCpf)
  const guardianCpf = guardianCpfBruto ? validarCpf(guardianCpfBruto) : null
  if (guardianCpfBruto && !guardianCpf) erros.guardianCpf = "CPF do responsável inválido."

  const menor = birthDate !== null && !erros.birthDate && idadeEm(birthDate, hoje) < 18
  if (menor && (!guardianName || guardianName.length < 3)) {
    erros.guardianName = "Menor de 18 anos: informe o nome do responsável legal (LGPD, art. 14)."
  }
  if (guardianName && guardianName.length > 120) erros.guardianName = "Nome longo demais."

  if (Object.keys(erros).length) return { ok: false, erros }
  return {
    ok: true,
    dados: {
      name,
      whatsapp: whatsapp!,
      email,
      cpf,
      birthDate,
      guardianName: menor || guardianName ? guardianName : null,
      guardianCpf: menor || guardianName ? guardianCpf : null,
    },
  }
}

export const STATUS_PAGAMENTO = { PENDING: "Pendente", PARTIAL: "Parcial", PAID: "Pago" } as const
export const FORMAS_PAGAMENTO = { PIX: "Pix", CREDIT_CARD: "Cartão de crédito", DEBIT_CARD: "Cartão de débito", CASH: "Dinheiro" } as const

export type DadosPlano = {
  name: string
  totalSessions: number
  completedSessions: number
  totalAmount: string // decimal com 2 casas, para o Decimal do Prisma
  paymentStatus: keyof typeof STATUS_PAGAMENTO
  paymentType: keyof typeof FORMAS_PAGAMENTO | null
}

type CampoPlano = keyof DadosPlano

/** "1.234,56", "1234,56" ou "1234.56" → "1234.56". */
export function lerValor(entrada: unknown): string | null {
  let t = texto(entrada).replace(/[R$\s]/g, "")
  if (!t) return null
  if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".")
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(t)) return null
  return Number(t).toFixed(2)
}

const inteiro = (v: unknown) => {
  const t = texto(v)
  return /^\d{1,3}$/.test(t) ? Number(t) : NaN
}

export function lerDadosPlano(
  entrada: Record<string, unknown>,
): { ok: true; dados: DadosPlano } | { ok: false; erros: Erros<CampoPlano> } {
  const erros: Erros<CampoPlano> = {}

  const name = texto(entrada.name).replace(/\s+/g, " ")
  if (name.length < 2) erros.name = "Dê um nome ao plano, como \"Criolipólise, 4 sessões\"."
  else if (name.length > 120) erros.name = "Nome longo demais."

  const totalSessions = inteiro(entrada.totalSessions)
  if (!Number.isInteger(totalSessions) || totalSessions < 1 || totalSessions > 100) erros.totalSessions = "De 1 a 100 sessões."

  const completedSessions = texto(entrada.completedSessions) === "" ? 0 : inteiro(entrada.completedSessions)
  if (!Number.isInteger(completedSessions) || completedSessions < 0) erros.completedSessions = "Número inválido."
  else if (!erros.totalSessions && completedSessions > totalSessions) erros.completedSessions = "Não pode passar do total de sessões."

  const totalAmount = lerValor(entrada.totalAmount)
  if (totalAmount === null) erros.totalAmount = "Valor inválido. Exemplo: 1.200,00."

  const status = texto(entrada.paymentStatus) || "PENDING"
  if (!(status in STATUS_PAGAMENTO)) erros.paymentStatus = "Situação inválida."

  const forma = texto(entrada.paymentType)
  if (forma && !(forma in FORMAS_PAGAMENTO)) erros.paymentType = "Forma de pagamento inválida."

  if (Object.keys(erros).length) return { ok: false, erros }
  return {
    ok: true,
    dados: {
      name,
      totalSessions,
      completedSessions,
      totalAmount: totalAmount!,
      paymentStatus: status as DadosPlano["paymentStatus"],
      paymentType: (forma || null) as DadosPlano["paymentType"],
    },
  }
}
