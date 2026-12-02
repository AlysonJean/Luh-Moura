/*
 * Regras puras da agenda, do estoque e do financeiro (testadas em tests/gestao.test.mjs).
 * Horários: a clínica fica em Belo Horizonte (America/Sao_Paulo, UTC-3, sem horário de verão desde 2019).
 * O banco guarda em UTC; a tela mostra e recebe no horário de Brasília.
 */
import { lerData, lerValor, type Erros } from "./paciente.ts"

export const FUSO = "America/Sao_Paulo"
const OFFSET = "-03:00"
const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "")
const DIA = /^\d{4}-\d{2}-\d{2}$/

/** "AAAA-MM-DD" de uma data, no horário de Brasília. */
export function diaDe(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: FUSO, year: "numeric", month: "2-digit", day: "2-digit" }).format(d)
}

/** "HH:MM" de uma data, no horário de Brasília. */
export function horaDe(d: Date): string {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(d)
}

export function inicioDoDia(dia: string): Date {
  return new Date(`${dia}T00:00:00${OFFSET}`)
}

export function somarDias(dia: string, n: number): string {
  const d = new Date(`${dia}T12:00:00Z`)
  d.setUTCDate(d.getUTCDate() + n)
  return d.toISOString().slice(0, 10)
}

export function diaValido(dia: unknown): dia is string {
  return typeof dia === "string" && DIA.test(dia) && lerData(dia) !== null
}

/* ---------------- Agenda ---------------- */

export const STATUS_HORARIO = {
  SCHEDULED: "Agendado",
  COMPLETED: "Atendido",
  NO_SHOW: "Faltou",
  CANCELED: "Cancelado",
  FOLLOW_UP: "Retorno",
} as const
export const LOCAIS = { CLINIC: "Na clínica", HOME: "Em casa" } as const
export const DURACOES = { "30": "30 min", "45": "45 min", "60": "1 h", "90": "1 h 30", "120": "2 h", "180": "3 h" } as const

export type DadosHorario = {
  patientId: string
  startsAt: Date
  durationMin: number
  service: string
  location: keyof typeof LOCAIS
  notes: string | null
}

export function lerDadosHorario(entrada: Record<string, unknown>): { ok: true; dados: DadosHorario } | { ok: false; erros: Erros<keyof DadosHorario | "dia" | "hora"> } {
  const erros: Erros<keyof DadosHorario | "dia" | "hora"> = {}
  const patientId = texto(entrada.patientId)
  if (!patientId) erros.patientId = "Escolha a paciente."

  const dia = texto(entrada.dia)
  if (!diaValido(dia)) erros.dia = "Data inválida."
  const hora = texto(entrada.hora)
  const mh = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hora)
  if (!mh) erros.hora = "Hora inválida."
  else if (Number(mh[1]) < 6 || Number(mh[1]) > 22) erros.hora = "Escolha um horário entre 06:00 e 22:00."

  const durationMin = Number(texto(entrada.durationMin))
  if (!(String(durationMin) in DURACOES)) erros.durationMin = "Duração inválida."

  const service = texto(entrada.service).replace(/\s+/g, " ")
  if (service.length < 2) erros.service = "Escreva o serviço, como \"Avaliação\" ou \"Sessão de criolipólise\"."
  else if (service.length > 80) erros.service = "Texto longo demais (máximo de 80 caracteres)."

  const location = texto(entrada.location) || "CLINIC"
  if (!(location in LOCAIS)) erros.location = "Local inválido."

  const notes = texto(entrada.notes) || null
  if (notes && notes.length > 300) erros.notes = "Observação longa demais (máximo de 300 caracteres)."

  if (Object.keys(erros).length) return { ok: false, erros }
  return {
    ok: true,
    dados: { patientId, startsAt: new Date(`${dia}T${hora}:00${OFFSET}`), durationMin, service, location: location as DadosHorario["location"], notes },
  }
}

type HorarioExistente = { id: string; startsAt: Date; durationMin: number; status: string }

/** Horários que se sobrepõem ao novo (cancelados e faltas não contam). */
export function conflitos(inicio: Date, duracaoMin: number, existentes: HorarioExistente[], ignorarId?: string) {
  const fim = inicio.getTime() + duracaoMin * 60_000
  return existentes.filter((h) => {
    if (h.id === ignorarId || h.status === "CANCELED" || h.status === "NO_SHOW") return false
    const hi = h.startsAt.getTime()
    return hi < fim && inicio.getTime() < hi + h.durationMin * 60_000
  })
}

/*
 * Texto pré-preenchido do WhatsApp para confirmar o horário. Só nome, data e hora: o serviço fica de fora porque
 * pode revelar procedimento (dado de saúde nunca vai em texto pré-preenchido, LGPD art. 11; CLAUDE.md).
 */
export function mensagemConfirmacao(nomeCompleto: string, inicio: Date, emCasa: boolean): string {
  const nome = nomeCompleto.trim().split(/\s+/)[0]
  const data = new Intl.DateTimeFormat("pt-BR", { timeZone: FUSO, weekday: "long", day: "2-digit", month: "2-digit" }).format(inicio)
  const onde = emCasa ? "o atendimento em casa" : "o seu horário na Luh Moura Estética Avançada"
  return `Olá, ${nome}! Passando para confirmar ${onde} ${data}, às ${horaDe(inicio)}. Pode me responder "confirmo"?`
}

/* ---------------- Estoque ---------------- */

export const MOTIVOS_BAIXA = {
  USO_PACIENTE: "Uso em paciente",
  PERDA: "Perda ou quebra",
  VENCIMENTO: "Vencido",
  AJUSTE: "Ajuste de contagem",
} as const

export type Semaforo = "critical" | "warning" | "ok"
export function semaforo(total: number, minimo: number): Semaforo {
  if (total <= 0) return "critical"
  if (total <= minimo) return "warning"
  return "ok"
}

export type Validade = "vencido" | "vence-em-30" | "ok"
export function situacaoValidade(validade: Date, hoje: Date): Validade {
  const dias = (validade.getTime() - hoje.getTime()) / 86_400_000
  if (dias < 0) return "vencido"
  if (dias <= 30) return "vence-em-30"
  return "ok"
}

/** Primeiro a vencer, primeiro a sair (FEFO): o lote com saldo e dentro da validade que vence antes. */
export function loteFefo<T extends { id: string; expiryDate: Date; currentQuantity: number }>(lotes: T[], hoje: Date): T | null {
  return (
    lotes
      .filter((l) => l.currentQuantity > 0 && l.expiryDate.getTime() >= hoje.getTime() - 86_400_000)
      .sort((a, b) => a.expiryDate.getTime() - b.expiryDate.getTime())[0] ?? null
  )
}

const inteiroPositivo = (v: unknown, max: number) => {
  const t = texto(v)
  const n = /^\d{1,6}$/.test(t) ? Number(t) : NaN
  return Number.isInteger(n) && n >= 1 && n <= max ? n : null
}

export function lerDadosProduto(entrada: Record<string, unknown>) {
  const erros: Erros<"name" | "brand" | "unit" | "minThreshold"> = {}
  const name = texto(entrada.name).replace(/\s+/g, " ")
  if (name.length < 2 || name.length > 80) erros.name = "Nome do produto entre 2 e 80 caracteres."
  const brand = texto(entrada.brand) || null
  if (brand && brand.length > 60) erros.brand = "Marca longa demais."
  const unit = texto(entrada.unit) || "un"
  if (unit.length > 12) erros.unit = "Unidade longa demais (ex.: un, ml, frasco)."
  const minThreshold = texto(entrada.minThreshold) === "" ? 0 : Number(texto(entrada.minThreshold))
  if (!Number.isInteger(minThreshold) || minThreshold < 0 || minThreshold > 10000) erros.minThreshold = "Número inválido."
  if (Object.keys(erros).length) return { ok: false as const, erros }
  return { ok: true as const, dados: { name, brand, unit, minThreshold } }
}

export function lerDadosLote(entrada: Record<string, unknown>) {
  const erros: Erros<"lotNumber" | "expiryDate" | "quantity"> = {}
  const lotNumber = texto(entrada.lotNumber)
  if (lotNumber.length < 1 || lotNumber.length > 40) erros.lotNumber = "Informe o número do lote."
  const expiryDate = lerData(entrada.expiryDate)
  if (!expiryDate) erros.expiryDate = "Informe a validade."
  const quantity = inteiroPositivo(entrada.quantity, 100000)
  if (!quantity) erros.quantity = "Quantidade inteira, a partir de 1."
  if (Object.keys(erros).length) return { ok: false as const, erros }
  return { ok: true as const, dados: { lotNumber, expiryDate: expiryDate!, quantity: quantity! } }
}

export function lerDadosBaixa(entrada: Record<string, unknown>) {
  const erros: Erros<"batchId" | "quantity" | "reason" | "patientId"> = {}
  const batchId = texto(entrada.batchId)
  if (!batchId) erros.batchId = "Escolha o lote."
  const quantity = inteiroPositivo(entrada.quantity, 100000)
  if (!quantity) erros.quantity = "Quantidade inteira, a partir de 1."
  const reason = texto(entrada.reason)
  if (!(reason in MOTIVOS_BAIXA)) erros.reason = "Escolha o motivo."
  const patientId = texto(entrada.patientId) || null
  if (reason === "USO_PACIENTE" && !patientId) erros.patientId = "Uso em paciente: escolha a paciente (rastreabilidade do lote)."
  if (Object.keys(erros).length) return { ok: false as const, erros }
  return {
    ok: true as const,
    dados: { batchId, quantity: quantity!, reason: reason as keyof typeof MOTIVOS_BAIXA, patientId: reason === "USO_PACIENTE" ? patientId : null },
  }
}

/* ---------------- Financeiro ---------------- */

export function statusPagamento(total: number, pago: number): "PENDING" | "PARTIAL" | "PAID" {
  if (pago <= 0) return "PENDING"
  return pago + 0.005 >= total ? "PAID" : "PARTIAL"
}

export const METODOS = { PIX: "Pix", CREDIT_CARD: "Cartão de crédito", DEBIT_CARD: "Cartão de débito", CASH: "Dinheiro" } as const

export function lerDadosPagamento(entrada: Record<string, unknown>, hoje: Date = new Date()) {
  const erros: Erros<"amount" | "paidAt" | "method"> = {}
  const amount = lerValor(entrada.amount)
  if (!amount || Number(amount) <= 0) erros.amount = "Valor inválido. Exemplo: 400,00."
  const paidAt = lerData(entrada.paidAt)
  if (!paidAt) erros.paidAt = "Informe a data do pagamento."
  else if (paidAt.getTime() > hoje.getTime() + 86_400_000) erros.paidAt = "A data não pode ser futura."
  const method = texto(entrada.method)
  if (!(method in METODOS)) erros.method = "Escolha a forma de pagamento."
  if (Object.keys(erros).length) return { ok: false as const, erros }
  return { ok: true as const, dados: { amount: amount!, paidAt: paidAt!, method: method as keyof typeof METODOS } }
}

/** Mês "AAAA-MM" → início e fim (exclusivo), no horário de Brasília. */
export function intervaloDoMes(mes: string): { inicio: Date; fim: Date } | null {
  const m = /^(\d{4})-(\d{2})$/.exec(mes)
  if (!m || Number(m[2]) < 1 || Number(m[2]) > 12) return null
  const proximo = Number(m[2]) === 12 ? `${Number(m[1]) + 1}-01` : `${m[1]}-${String(Number(m[2]) + 1).padStart(2, "0")}`
  return { inicio: new Date(`${mes}-01T00:00:00${OFFSET}`), fim: new Date(`${proximo}-01T00:00:00${OFFSET}`) }
}
