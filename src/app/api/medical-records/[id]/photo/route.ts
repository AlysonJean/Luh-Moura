import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { ehEquipeVerificada } from "@/lib/staff-guard"
import { db } from "@/lib/db"

/**
 * Entrega a foto de um registro clínico, guardada no banco (tabela ClinicalPhoto). Pode ver: a equipe (cada
 * visualização vai para o AuditLog) e a própria paciente. Use como <img src={`/api/medical-records/${id}/photo`} />.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id } = await params
  // Primeiro só o dono do registro, sem os bytes: quem não pode ver não faz o banco ler a foto.
  const record = await db.medicalRecord.findUnique({
    where: { id },
    select: { id: true, patientId: true, photo: { select: { id: true } } },
  })

  const role = session.user.role
  // Equipe só com a verificação em duas etapas; sem ela, a foto fica escondida como se não existisse
  const isStaff = ehEquipeVerificada(session)
  const isOwner = role === "PATIENT" && record?.patientId === session.user.id

  // 404 também para quem não pode ver, para não revelar que o registro existe.
  if (!record?.photo || (!isStaff && !isOwner)) {
    return NextResponse.json({ error: "Foto não encontrada" }, { status: 404 })
  }

  const foto = await db.clinicalPhoto.findUnique({
    where: { id: record.photo.id },
    select: { data: true, mimeType: true },
  })
  if (!foto) {
    return NextResponse.json({ error: "Foto não encontrada" }, { status: 404 })
  }

  if (isStaff) {
    await db.auditLog.create({
      data: { userId: session.user.id, action: "VIEW_MEDICAL_PHOTO", resourceId: record.id },
    })
  }

  return new Response(new Uint8Array(foto.data), {
    headers: {
      "Content-Type": foto.mimeType,
      "Content-Length": String(foto.data.length),
      "Content-Disposition": "inline",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
