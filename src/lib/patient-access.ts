import { db } from "@/lib/db"
import { generateToken, hashToken } from "@/lib/crypto"
import { ACCESS_LINK_TTL_HOURS, toWhatsappDigits } from "@/lib/clinic"

/**
 * Gera o link de acesso ao portal de uma paciente e o link wa.me para a equipe enviá-lo.
 *
 * O token volta em claro só aqui, para ser enviado à paciente. Chame apenas em código de servidor
 * que já confirmou que quem pede é da equipe (ADMIN/ASSISTANT). Nunca exponha isso em rota pública:
 * quem recebe o link entra no portal da paciente.
 *
 * Para automatizar o envio no futuro (API oficial do WhatsApp Business), troque só a montagem do
 * `whatsappLink` por um envio feito pelo servidor; o resto do fluxo continua igual.
 */
export async function issuePatientAccessLink(patientId: string, issuedByUserId: string) {
  const patient = await db.patient.findUnique({
    where: { id: patientId },
    select: { id: true, name: true, whatsapp: true, inactivatedAt: true },
  })
  // Paciente inativa não recebe link novo (o histórico continua guardado)
  if (!patient || patient.inactivatedAt) return null

  // Um link válido por vez: gerar outro cancela os anteriores que ainda não foram usados.
  await db.loginToken.updateMany({
    where: { patientId: patient.id, usedAt: null },
    data: { usedAt: new Date() },
  })

  const token = generateToken()
  const expiresAt = new Date(Date.now() + ACCESS_LINK_TTL_HOURS * 60 * 60 * 1000)

  await db.loginToken.create({
    data: { tokenHash: hashToken(token), patientId: patient.id, expiresAt },
  })

  await db.auditLog.create({
    data: { userId: issuedByUserId, action: "ISSUE_PATIENT_ACCESS_LINK", resourceId: patient.id },
  })

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
  // Código depois do "#": o navegador não o envia ao servidor, então ele não fica em log nenhum.
  const loginUrl = `${appUrl}/login#token=${token}`
  const firstName = patient.name.split(" ")[0]
  const message =
    `Olá, ${firstName}! Aqui está o seu link de acesso ao portal Luh Moura: ${loginUrl}\n\n` +
    `Ele vale por ${ACCESS_LINK_TTL_HOURS} horas e funciona uma única vez. Por segurança, não compartilhe.`

  return {
    patientName: patient.name,
    whatsappLink: `https://wa.me/${toWhatsappDigits(patient.whatsapp)}?text=${encodeURIComponent(message)}`,
    expiresAt,
  }
}
