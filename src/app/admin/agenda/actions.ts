"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { requireStaff } from "@/lib/staff-guard"
import { STATUS_HORARIO, conflitos, diaDe, horaDe, lerDadosHorario } from "@/lib/gestao"
import type { EstadoForm } from "@/app/admin/pacientes/actions"

/* Agenda: cada ação confere a equipe e grava AuditLog (horário é dado de paciente). */

const valoresDe = (fd: FormData) =>
  Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>

export async function salvarHorario(id: string | null, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const lido = lerDadosHorario(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }
  const d = lido.dados

  const paciente = await db.patient.findUnique({ where: { id: d.patientId }, select: { inactivatedAt: true } })
  if (!paciente) return { erros: { patientId: "Paciente não encontrada." }, valores }
  if (paciente.inactivatedAt) return { erros: { patientId: "Paciente inativa: reative antes de agendar." }, valores }

  // Conflito: horários do mesmo período que se sobrepõem (a equipe pode confirmar e marcar mesmo assim)
  const janela = 6 * 3_600_000
  const proximos = await db.appointment.findMany({
    where: { startsAt: { gte: new Date(d.startsAt.getTime() - janela), lt: new Date(d.startsAt.getTime() + janela) } },
    select: { id: true, startsAt: true, durationMin: true, status: true, patient: { select: { name: true } } },
  })
  const choques = conflitos(d.startsAt, d.durationMin, proximos, id ?? undefined)
  if (choques.length && valores.forcar !== "1") {
    const c = choques[0] as (typeof proximos)[number]
    return {
      erros: { hora: `Conflita com ${c.patient.name.split(" ")[0]} às ${horaDe(c.startsAt)}. Marque "marcar mesmo assim" para confirmar.` },
      valores,
      conflito: true,
    }
  }

  if (id) {
    const atual = await db.appointment.findUnique({ where: { id }, select: { id: true } })
    if (!atual) return { erroGeral: "Horário não encontrado." }
    await db.appointment.update({ where: { id }, data: d })
    await db.auditLog.create({ data: { userId: session.user.id, action: "UPDATE_APPOINTMENT", resourceId: id } })
  } else {
    const novo = await db.appointment.create({ data: d, select: { id: true } })
    await db.auditLog.create({ data: { userId: session.user.id, action: "CREATE_APPOINTMENT", resourceId: novo.id, details: `paciente: ${d.patientId}` } })
  }
  revalidatePath("/admin/agenda")
  redirect(`/admin/agenda?dia=${diaDe(d.startsAt)}`)
}

export async function mudarSituacao(id: string, status: keyof typeof STATUS_HORARIO): Promise<void> {
  const session = await requireStaff()
  if (!(status in STATUS_HORARIO)) return
  const h = await db.appointment.update({ where: { id }, data: { status }, select: { startsAt: true } })
  await db.auditLog.create({ data: { userId: session.user.id, action: "UPDATE_APPOINTMENT", resourceId: id, details: `situação: ${status}` } })
  revalidatePath("/admin/agenda")
  revalidatePath(`/admin/agenda?dia=${diaDe(h.startsAt)}`)
}
