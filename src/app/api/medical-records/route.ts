import { NextRequest, NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { ehEquipeVerificada } from "@/lib/staff-guard"
import { db } from "@/lib/db"
import { uploadImage } from "@/lib/cloudinary"

const IMAGE_DATA_URL = /^data:image\/(jpeg|png|webp|heic|heif);base64,/i
const MAX_IMAGE_DATA_URL_LENGTH = 14_000_000 // cerca de 10 MB de imagem em base64

export async function POST(request: NextRequest) {
  const session = await auth()

  // Só equipe que entrou com a verificação em duas etapas (src/lib/staff-guard.ts)
  if (!ehEquipeVerificada(session)) {
    return NextResponse.json({ error: "Não autorizado" }, { status: 403 })
  }

  const body = await request.json().catch(() => null)
  const { patientId, procedureName, imageDataUrl, annotations } = body ?? {}

  if (
    typeof patientId !== "string" ||
    typeof procedureName !== "string" ||
    !procedureName.trim() ||
    typeof imageDataUrl !== "string"
  ) {
    return NextResponse.json({ error: "Dados incompletos" }, { status: 400 })
  }

  // Só aceita a foto enviada do aparelho (data URL); nunca uma URL externa para o Cloudinary buscar.
  if (!IMAGE_DATA_URL.test(imageDataUrl)) {
    return NextResponse.json({ error: "Envie uma foto em JPG, PNG, WEBP ou HEIC." }, { status: 400 })
  }

  if (imageDataUrl.length > MAX_IMAGE_DATA_URL_LENGTH) {
    return NextResponse.json({ error: "A foto passa de 10 MB. Envie uma versão menor." }, { status: 413 })
  }

  const patient = await db.patient.findUnique({ where: { id: patientId }, select: { id: true } })
  if (!patient) {
    return NextResponse.json({ error: "Paciente não encontrada" }, { status: 404 })
  }

  try {
    const photoUrl = await uploadImage(imageDataUrl, "patient_records", { private: true })

    const record = await db.medicalRecord.create({
      data: {
        patientId: patient.id,
        procedureName: procedureName.trim().slice(0, 200),
        anamneseData: {},
        photoUrl,
        annotations: Array.isArray(annotations) ? annotations : [],
      },
    })

    await db.auditLog.create({
      data: {
        userId: session.user.id,
        action: "CREATE_MEDICAL_RECORD",
        resourceId: record.id,
      },
    })

    // A URL da foto não volta para o navegador: ela é servida por /api/medical-records/[id]/photo.
    return NextResponse.json({ id: record.id })
  } catch (error) {
    console.error("Failed to create medical record:", error)
    return NextResponse.json({ error: "Não foi possível salvar o registro" }, { status: 500 })
  }
}
