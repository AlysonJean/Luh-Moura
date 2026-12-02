import { PrismaClient } from '@prisma/client'
import { PrismaNeon } from '@prisma/adapter-neon'
import { PrismaPg } from '@prisma/adapter-pg'

/*
 * Um único PrismaClient por processo, com driver adapter.
 * - Neon (produção e qualquer endereço *.neon.tech): PrismaNeon, por WebSocket.
 * - Postgres local (localhost/127.0.0.1): PrismaPg, por TCP. Serve ao banco de testes descartável, que não tem os
 *   dados reais (veja "Banco de testes local" no CLAUDE.md). O PrismaNeon não fala com um Postgres comum.
 */
const connectionString = `${process.env.DATABASE_URL}`
const ehLocal = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(connectionString)
const adapter = ehLocal ? new PrismaPg({ connectionString }) : new PrismaNeon({ connectionString })

const prismaClientSingleton = () => {
  return new PrismaClient({ adapter })
}

declare global {
  var prisma: undefined | ReturnType<typeof prismaClientSingleton>
}

export const db = globalThis.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== 'production') globalThis.prisma = db
