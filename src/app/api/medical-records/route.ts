import { createHash } from "node:crypto"
import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { ehEquipeVerificada } from "@/lib/staff-guard"
import { db } from "@/lib/db"
import { lerFotoDataUrl } from "@/lib/foto-clinica"

export async function POST(request: NextRequest) {
  const session = await auth()

  // Só equipe que entrou com a verificação em duas etapas (src/lib/staff-guard.ts)
  if (!ehEquipeVerificada(session)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const { patientId, procedureName, imageDataUrl, annotations } = body ?? {}

  if (typeof patientId !== "string" || typeof procedureName !== "string" || !procedureName.trim()) {
    return NextResponse.json({ error: "Dados incompletos" }, { status: 400 })
  }

  // Só aceita a foto enviada do aparelho (data URL), conferida pelos primeiros bytes (src/lib/foto-clinica.ts).
  const foto = lerFotoDataUrl(imageDataUrl)
  if (!foto.ok) {
    return NextResponse.json({ error: foto.erro }, { status: foto.status })
  }

  const patient = await db.patient.findUnique({ where: { id: patientId }, select: { id: true } })
  if (!patient) {
    return NextResponse.json({ error: "Paciente não encontrada" }, { status: 404 })
  }

  try {
    // Registro, foto e auditoria juntos: ou grava tudo, ou nada.
    const record = await db.$transaction(async (tx) => {
      const criado = await tx.medicalRecord.create({
        data: {
          patientId: patient.id,
          procedureName: procedureName.trim().slice(0, 200),
          anamneseData: {},
          annotations: Array.isArray(annotations) ? annotations.slice(0, 50) : [],
          photo: {
            create: {
              mimeType: foto.mimeType,
              data: foto.bytes,
              sizeBytes: foto.bytes.length,
              sha256: createHash("sha256").update(foto.bytes).digest("hex"),
            },
          },
        },
        select: { id: true },
      })
      await tx.auditLog.create({
        data: { userId: session.user.id, action: "CREATE_MEDICAL_RECORD", resourceId: criado.id },
      })
      return criado
    })

    // A foto só sai por /api/medical-records/[id]/photo, que confere quem pede.
    return NextResponse.json({ id: record.id })
  } catch (error) {
    // Sem dados da paciente no log: só o tipo do erro.
    console.error("Falha ao gravar registro clínico:", error instanceof Error ? error.name : "erro")
    return NextResponse.json({ error: "Não foi possível salvar o registro" }, { status: 500 })
  }
}
