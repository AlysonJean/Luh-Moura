import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { ehEquipeVerificada } from "@/lib/staff-guard"
import { db } from "@/lib/db"
import { serverFetchUrl } from "@/lib/cloudinary"

/**
 * Entrega a foto de um registro clínico. Pode ver: a equipe (cada visualização vai para o AuditLog)
 * e a própria paciente. Use como <img src={`/api/medical-records/${id}/photo`} />.
 */
export async function GET(_request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 401 })
  }

  const { id } = await params
  const record = await db.medicalRecord.findUnique({
    where: { id },
    select: { id: true, patientId: true, photoUrl: true },
  })

  const role = session.user.role
  // Equipe só com a verificação em duas etapas; sem ela, a foto fica escondida como se não existisse
  const isStaff = ehEquipeVerificada(session)
  const isOwner = role === "PATIENT" && record?.patientId === session.user.id

  // 404 também para quem não pode ver, para não revelar que o registro existe.
  if (!record?.photoUrl || (!isStaff && !isOwner)) {
    return NextResponse.json({ error: "Foto não encontrada" }, { status: 404 })
  }

  const source = serverFetchUrl(record.photoUrl)
  const upstream = source ? await fetch(source, { cache: "no-store" }) : null

  if (!upstream?.ok || !upstream.body) {
    return NextResponse.json({ error: "Não foi possível carregar a foto" }, { status: 502 })
  }

  if (isStaff) {
    await db.auditLog.create({
      data: { userId: session.user.id, action: "VIEW_MEDICAL_PHOTO", resourceId: record.id },
    })
  }

  return new Response(upstream.body, {
    headers: {
      "Content-Type": upstream.headers.get("content-type") ?? "image/jpeg",
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  })
}
