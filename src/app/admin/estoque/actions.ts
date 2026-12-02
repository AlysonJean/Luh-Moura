"use server"

import { redirect } from "next/navigation"
import { revalidatePath } from "next/cache"
import { db } from "@/lib/db"
import { requireStaff } from "@/lib/staff-guard"
import { lerDadosBaixa, lerDadosLote, lerDadosProduto } from "@/lib/gestao"
import type { EstadoForm } from "@/app/admin/pacientes/actions"

/*
 * Estoque com lote e validade. A baixa "uso em paciente" liga o lote à paciente atendida (rastreabilidade sanitária
 * e LGPD art. 11, II, "a"), aparece na ficha dela e gera AuditLog. Saldo nunca fica negativo: a baixa só passa se o
 * lote tiver a quantidade (condição no próprio UPDATE).
 */

const valoresDe = (fd: FormData) =>
  Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string")) as Record<string, string>

export async function salvarProduto(id: string | null, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const lido = lerDadosProduto(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }
  let itemId = id
  if (id) {
    await db.inventoryItem.update({ where: { id }, data: lido.dados })
    await db.auditLog.create({ data: { userId: session.user.id, action: "UPDATE_INVENTORY_ITEM", resourceId: id } })
  } else {
    const novo = await db.inventoryItem.create({ data: lido.dados, select: { id: true } })
    itemId = novo.id
    await db.auditLog.create({ data: { userId: session.user.id, action: "CREATE_INVENTORY_ITEM", resourceId: novo.id } })
  }
  revalidatePath("/admin/estoque")
  redirect(`/admin/estoque/${itemId}`)
}

export async function entradaLote(itemId: string, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const lido = lerDadosLote(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }
  const { lotNumber, expiryDate, quantity } = lido.dados
  const lote = await db.$transaction(async (tx) => {
    const l = await tx.inventoryBatch.create({ data: { itemId, lotNumber, expiryDate, initialQuantity: quantity, currentQuantity: quantity }, select: { id: true } })
    await tx.stockMovement.create({ data: { itemId, batchId: l.id, quantityChange: quantity, reason: "ENTRADA" } })
    return l
  })
  await db.auditLog.create({ data: { userId: session.user.id, action: "STOCK_IN", resourceId: lote.id, details: `item: ${itemId}, quantidade: ${quantity}` } })
  revalidatePath(`/admin/estoque/${itemId}`)
  revalidatePath("/admin/estoque")
  return { ok: true }
}

export async function baixaEstoque(itemId: string, _prev: EstadoForm, fd: FormData): Promise<EstadoForm> {
  const session = await requireStaff()
  const valores = valoresDe(fd)
  const lido = lerDadosBaixa(valores)
  if (!lido.ok) return { erros: lido.erros as Record<string, string>, valores }
  const { batchId, quantity, reason, patientId } = lido.dados

  if (patientId) {
    const p = await db.patient.findUnique({ where: { id: patientId }, select: { id: true } })
    if (!p) return { erros: { patientId: "Paciente não encontrada." }, valores }
  }

  const feito = await db.$transaction(async (tx) => {
    const r = await tx.inventoryBatch.updateMany({
      where: { id: batchId, itemId, currentQuantity: { gte: quantity } },
      data: { currentQuantity: { decrement: quantity } },
    })
    if (!r.count) return null
    return tx.stockMovement.create({ data: { itemId, batchId, patientId, quantityChange: -quantity, reason }, select: { id: true } })
  })
  if (!feito) return { erros: { quantity: "O lote não tem essa quantidade." }, valores }

  await db.auditLog.create({
    data: { userId: session.user.id, action: patientId ? "STOCK_USE_PATIENT" : "STOCK_OUT", resourceId: feito.id, details: patientId ? `paciente: ${patientId}` : `motivo: ${reason}` },
  })
  revalidatePath(`/admin/estoque/${itemId}`)
  revalidatePath("/admin/estoque")
  if (patientId) revalidatePath(`/admin/pacientes/${patientId}`)
  return { ok: true }
}
