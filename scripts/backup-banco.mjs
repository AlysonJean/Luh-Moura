// Cópia de segurança do banco, cifrada (AES-256-GCM, chave derivada da senha com scrypt).
//
//   npm run db:backup                      gera backups/backup-AAAA-MM-DD.json.enc
//   npm run db:backup -- --verificar ARQ   abre a cópia e mostra quantas linhas há em cada tabela
//
// A senha vem de BACKUP_SENHA no .env (mínimo de 16 caracteres). Sem a senha, a cópia não abre: guarde-a no
// gerenciador de senhas da clínica, longe do arquivo. A pasta backups/ fica fora do git.
// A cópia tem dados de saúde (LGPD, art. 11): guarde só em lugar com acesso restrito, nunca em e-mail ou WhatsApp.
//
// A recuperação principal é a restauração de ponto no tempo do Neon (console do Neon > Branches > Restore).
// Esta cópia é a reserva para o caso de a conta do Neon se perder. Rode uma vez por mês e confira com --verificar.
import "dotenv/config";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const senha = process.env.BACKUP_SENHA || "";
if (senha.length < 16) {
  console.error("Defina BACKUP_SENHA no .env, com pelo menos 16 caracteres.");
  process.exit(1);
}
const chave = (sal) => scryptSync(senha, sal, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

if (process.argv[2] === "--verificar") {
  const arquivo = process.argv[3];
  const [cab, sal, iv, tag, dados] = readFileSync(arquivo, "utf8").trim().split(".");
  if (cab !== "lm-backup-v1") throw new Error("Arquivo não é uma cópia deste sistema.");
  const d = createDecipheriv("aes-256-gcm", chave(Buffer.from(sal, "base64url")), Buffer.from(iv, "base64url"));
  d.setAuthTag(Buffer.from(tag, "base64url"));
  const copia = JSON.parse(Buffer.concat([d.update(Buffer.from(dados, "base64url")), d.final()]).toString("utf8"));
  console.log(`Cópia de ${copia.geradaEm} (migração ${copia.migracao ?? "?"}):`);
  for (const [tabela, linhas] of Object.entries(copia.tabelas)) console.log(`  ${tabela.padEnd(18)} ${linhas.length}`);
  process.exit(0);
}

const sql = neon(process.env.DIRECT_URL || process.env.DATABASE_URL);
const tabelas = await sql`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'RateLimit' order by 1`;
const copia = { geradaEm: new Date().toISOString(), migracao: null, tabelas: {} };
for (const { table_name } of tabelas) {
  copia.tabelas[table_name] = await sql.query(`select * from "${table_name.replace(/"/g, '""')}"`);
}
copia.migracao = copia.tabelas._prisma_migrations?.at(-1)?.migration_name ?? null;

const sal = randomBytes(16);
const iv = randomBytes(12);
const c = createCipheriv("aes-256-gcm", chave(sal), iv);
const dados = Buffer.concat([c.update(JSON.stringify(copia), "utf8"), c.final()]);
mkdirSync("backups", { recursive: true });
const arquivo = `backups/backup-${copia.geradaEm.slice(0, 10)}.json.enc`;
writeFileSync(arquivo, ["lm-backup-v1", sal, iv, c.getAuthTag(), dados].map((b) => (typeof b === "string" ? b : b.toString("base64url"))).join("."), { mode: 0o600 });
console.log(`Cópia cifrada gravada em ${arquivo}. Confira com: npm run db:backup -- --verificar ${arquivo}`);
