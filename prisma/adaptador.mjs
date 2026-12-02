// Mesmo critério de src/lib/db.ts, para os scripts (seed, mfa:reset): Postgres local por TCP, Neon por WebSocket.
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaPg } from "@prisma/adapter-pg";

export function criarAdaptador(connectionString = process.env.DATABASE_URL) {
  return /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(connectionString ?? "")
    ? new PrismaPg({ connectionString })
    : new PrismaNeon({ connectionString });
}
