import { createHash } from "node:crypto"

/*
 * Limite de tentativas (janela fixa), guardado no banco: vale para todas as instâncias da Vercel ao mesmo tempo.
 * Antes ficava só na memória de cada instância, e quem caísse numa instância nova recomeçava a contagem.
 *
 * - A chave vira SHA-256 antes de ir para o banco: a tabela RateLimit não guarda IP nem e-mail em claro.
 * - Uma única instrução (INSERT ... ON CONFLICT) conta e renova a janela de forma atômica.
 * - Se o banco falhar, cai no limite em memória: a proteção diminui, mas o login não para.
 */

const buckets = new Map<string, { count: number; resetAt: number }>()
const MAX_BUCKETS = 10_000

/** Limite em memória, por instância. Só como reserva do limite no banco (e para os testes). */
export function checkRateLimitMemoria(key: string, limit: number, windowMs: number, agora = Date.now()): boolean {
  if (buckets.size > MAX_BUCKETS) {
    for (const [k, b] of buckets) if (b.resetAt <= agora) buckets.delete(k)
  }
  const bucket = buckets.get(key)
  if (!bucket || bucket.resetAt <= agora) {
    buckets.set(key, { count: 1, resetAt: agora + windowMs })
    return true
  }
  if (bucket.count >= limit) return false
  bucket.count += 1
  return true
}

/** true = pode tentar; false = passou do limite nesta janela. */
export async function checkRateLimit(key: string, limit: number, windowMs: number): Promise<boolean> {
  const agora = new Date()
  const fim = new Date(agora.getTime() + windowMs)
  const chave = createHash("sha256").update(key).digest("hex")
  try {
    const { db } = await import("@/lib/db")
    const linhas = await db.$queryRaw<{ count: number }[]>`
      INSERT INTO "RateLimit" ("key", "count", "resetAt") VALUES (${chave}, 1, ${fim})
      ON CONFLICT ("key") DO UPDATE SET
        "count" = CASE WHEN "RateLimit"."resetAt" <= ${agora} THEN 1 ELSE "RateLimit"."count" + 1 END,
        "resetAt" = CASE WHEN "RateLimit"."resetAt" <= ${agora} THEN ${fim} ELSE "RateLimit"."resetAt" END
      RETURNING "count"`
    // Faxina ocasional das janelas vencidas (não segura a resposta)
    if (Math.random() < 0.02) db.$executeRaw`DELETE FROM "RateLimit" WHERE "resetAt" < ${agora}`.catch(() => {})
    return (linhas[0]?.count ?? 1) <= limit
  } catch {
    return checkRateLimitMemoria(chave, limit, windowMs)
  }
}

export function getClientIp(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for")
  if (forwardedFor) return forwardedFor.split(",")[0].trim()
  return request.headers.get("x-real-ip") ?? "unknown"
}
