// Libera um novo cadastro da verificação em duas etapas de alguém da equipe que perdeu o celular.
// Uso: npm run mfa:reset -- pessoa@email.com
// No próximo login, a pessoa entra com a senha e cadastra o aplicativo de novo em /admin/seguranca.
// Atenção: o .env aponta para o banco de PRODUÇÃO. Confira com a pessoa antes de rodar.
import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

const email = (process.argv[2] || "").trim();
if (!email) {
  console.error("Uso: npm run mfa:reset -- pessoa@email.com");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaNeon({ connectionString: process.env.DATABASE_URL }) });
try {
  const user = await db.user.findUnique({ where: { email }, select: { id: true, totpEnabledAt: true } });
  if (!user) {
    console.error("Nenhum usuário da equipe com esse e-mail.");
    process.exit(1);
  }
  await db.user.update({ where: { id: user.id }, data: { totpSecret: null, totpEnabledAt: null, totpLastStep: null } });
  await db.auditLog.create({ data: { userId: user.id, action: "MFA_DISABLED", details: "liberado pelo desenvolvedor (scripts/mfa-reset.mjs)" } });
  console.log(user.totpEnabledAt ? "Verificação desativada. No próximo login, a pessoa cadastra o aplicativo de novo." : "A verificação não estava ativa; cadastro pendente apagado.");
} finally {
  await db.$disconnect();
}
