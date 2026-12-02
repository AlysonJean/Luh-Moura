"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { Prisma } from "@prisma/client"
import { db } from "@/lib/db"
import { requireStaff } from "@/lib/staff-guard"
import { lerDadosPaciente, lerDadosPlano, type DadosPaciente } from "@/lib/paciente"

/*
 * Ações do cadastro de pacientes e dos planos de tratamento. Cada uma confere a equipe (com a verificação em duas
 * etapas) antes de tudo e grava AuditLog, porque toda alteração de dados de paciente fica registrada (CLAUDE.md).
 * Os detalhes da auditoria levam só os NOMES dos campos alterados, nunca os valores.
 */

export type EstadoForm = {
  erros?: Record<string, string>
  erroGeral?: string
  valores?: Record<string, string>
  ok?: boolean
}

const valoresDe = (fd: FormData) =>
  Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>

const auditar = (userId: string, action: string, resourceId: string, details?: string) =>
  db.auditLog.create({ data: { userId, action, resourceId, details } })

/** WhatsApp e CPF são únicos: aponta o campo repetido antes de tentar gravar. */
async function repetido(dados: DadosPaciente, ignorarId?: string): Promise<Record<string, string> | null> {
  const outro = await db.patient.findFirst({
    where: {
      OR: [{ whatsapp: dados.whatsapp }, ...(dados.cpf ? [{ cpf: dados.cpf }] : [])],
      ...(ignorarId ? { NOT: { id: ignorarId } } : {}),
    },
    select: { whatsapp: true, cpf: true },
  })
  if (!outro) return null
  return outro.whatsapp === dados.whatsapp
    ? { whatsapp: "Já existe paciente com este WhatsApp." }
    : { cpf: "Já existe paciente com este CPF." }
}

const ehConflito = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002"

export async function criarPaciente(_prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const lido = lerDadosPaciente(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }

  const dup = await repetido(lido.dados)
  if (dup) return { erros: dup, valores }

  let id: string
  try {
    const p = await db.patient.create({ data: lido.dados, select: { id: true } })
    id = p.id
    await auditar(session.user.id, "CREATE_PATIENT", id)
  } catch (e) {
    if (ehConflito(e)) return { erroGeral: "WhatsApp ou CPF já cadastrado.", valores }
    console.error("Falha ao criar paciente:", e instanceof Error ? e.name : "erro")
    return { erroGeral: "Não foi possível salvar. Tente de novo.", valores }
  }
  redirect(`/admin/pacientes/${id}`)
}

export async function atualizarPaciente(id: string, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const atual = await db.patient.findUnique({ where: { id } })
  if (!atual) return { erroGeral: "Paciente não encontrada." }

  const lido = lerDadosPaciente(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }

  const dup = await repetido(lido.dados, id)
  if (dup) return { erros: dup, valores }

  const mudou = (Object.keys(lido.dados) as (keyof DadosPaciente)[]).filter((k) => {
    const antes = atual[k]
    const depois = lido.dados[k]
    return antes instanceof Date || depois instanceof Date
      ? (antes as Date | null)?.getTime() !== (depois as Date | null)?.getTime()
      : (antes ?? null) !== (depois ?? null)
  })

  if (mudou.length) {
    try {
      await db.patient.update({ where: { id }, data: lido.dados })
      await auditar(session.user.id, "UPDATE_PATIENT", id, `campos: ${mudou.join(", ")}`)
    } catch (e) {
      if (ehConflito(e)) return { erroGeral: "WhatsApp ou CPF já cadastrado.", valores }
      console.error("Falha ao atualizar paciente:", e instanceof Error ? e.name : "erro")
      return { erroGeral: "Não foi possível salvar. Tente de novo.", valores }
    }
  }
  redirect(`/admin/pacientes/${id}`)
}

/** Inativa ou reativa. Nada é apagado: o prontuário fica guardado (Lei 13.787/2018). */
export async function alternarAtiva(id: string, ativar: boolean): Promise<void> {
  const session = await requireStaff()
  await db.patient.update({ where: { id }, data: { inactivatedAt: ativar ? null : new Date() } })
  await auditar(session.user.id, ativar ? "REACTIVATE_PATIENT" : "INACTIVATE_PATIENT", id)
  revalidatePath(`/admin/pacientes/${id}`)
  revalidatePath("/admin/pacientes")
}

export async function criarPlano(patientId: string, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const paciente = await db.patient.findUnique({ where: { id: patientId }, select: { inactivatedAt: true } })
  if (!paciente) return { erroGeral: "Paciente não encontrada." }
  if (paciente.inactivatedAt) return { erroGeral: "Reative a paciente antes de criar um plano." }

  const lido = lerDadosPlano(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }

  const plano = await db.treatmentPlan.create({ data: { ...lido.dados, patientId }, select: { id: true } })
  await auditar(session.user.id, "CREATE_TREATMENT_PLAN", plano.id, `paciente: ${patientId}`)
  revalidatePath(`/admin/pacientes/${patientId}`)
  return { ok: true }
}

export async function atualizarPlano(planoId: string, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const atual = await db.treatmentPlan.findUnique({ where: { id: planoId } })
  if (!atual) return { erroGeral: "Plano não encontrado." }

  const lido = lerDadosPlano(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }

  const mudou = (Object.keys(lido.dados) as (keyof typeof lido.dados)[]).filter((k) =>
    k === "totalAmount" ? atual.totalAmount.toFixed(2) !== lido.dados.totalAmount : (atual[k] ?? null) !== (lido.dados[k] ?? null),
  )
  if (mudou.length) {
    await db.treatmentPlan.update({ where: { id: planoId }, data: lido.dados })
    await auditar(session.user.id, "UPDATE_TREATMENT_PLAN", planoId, `campos: ${mudou.join(", ")}`)
  }
  revalidatePath(`/admin/pacientes/${atual.patientId}`)
  return { ok: true }
}

/** Atalho do celular: soma uma sessão feita, sem passar do total. */
export async function registrarSessao(planoId: string): Promise<void> {
  const session = await requireStaff()
  const atual = await db.treatmentPlan.findUnique({ where: { id: planoId }, select: { patientId: true, completedSessions: true, totalSessions: true } })
  if (!atual) return
  // Condição no próprio UPDATE: dois toques seguidos não passam do total
  const r = await db.treatmentPlan.updateMany({
    where: { id: planoId, completedSessions: { lt: atual.totalSessions } },
    data: { completedSessions: { increment: 1 } },
  })
  if (!r.count) return
  await auditar(session.user.id, "UPDATE_TREATMENT_PLAN", planoId, "campos: completedSessions (+1)")
  revalidatePath(`/admin/pacientes/${atual.patientId}`)
}
