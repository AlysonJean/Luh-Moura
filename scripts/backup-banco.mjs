// Cópia de segurança do banco, cifrada (AES-256-GCM, chave derivada da senha com scrypt).
//
//   npm run db:backup                      gera backups/backup-AAAA-MM-DD.lmbk
//   npm run db:backup -- --verificar ARQ   abre a cópia, confere a integridade e mostra quantas linhas há em cada tabela
//
// A senha vem de BACKUP_SENHA no .env (mínimo de 16 caracteres). Sem a senha, a cópia não abre: guarde-a no
// gerenciador de senhas da clínica, longe do arquivo. A pasta backups/ fica fora do git.
// A cópia tem dados de saúde, inclusive as fotos clínicas (LGPD, art. 11): guarde só em lugar com acesso restrito,
// nunca em e-mail ou WhatsApp.
//
// A recuperação principal é a restauração de ponto no tempo do Neon (console do Neon > Branches > Restore).
// Esta cópia é a reserva para o caso de a conta do Neon se perder. Rode uma vez por mês e confira com --verificar.
//
// Formato (lmbk2): "LMBK2\n" + sal (16 bytes) + iv (12) + dados cifrados + etiqueta GCM (16).
// Os dados são NDJSON, uma linha por registro, gravados aos poucos (as fotos não precisam caber na memória):
//   {"t":"inicio",...}  {"t":"linha","tabela":"X","dados":{...}}  ...  {"t":"fim","contagem":{...}}
// Colunas binárias (a foto em ClinicalPhoto.data) vão como {"$bytes":"<base64>"}.
import "dotenv/config";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import { createReadStream, createWriteStream, mkdirSync, openSync, readSync, closeSync, statSync } from "node:fs";
import { once } from "node:events";
import { StringDecoder } from "node:string_decoder";
import { neon } from "@neondatabase/serverless";

const MAGICO = Buffer.from("LMBK2\n");
const senha = process.env.BACKUP_SENHA || "";
if (senha.length < 16) {
  console.error("Defina BACKUP_SENHA no .env, com pelo menos 16 caracteres.");
  process.exit(1);
}
const chave = (sal) => scryptSync(senha, sal, 32, { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 });

if (process.argv[2] === "--verificar") {
  try {
    await verificar(process.argv[3]);
    process.exit(0);
  } catch (e) {
    const motivo = e instanceof SyntaxError || /authenticate/i.test(String(e?.message)) ? "senha errada, ou arquivo alterado ou corrompido" : e.message;
    console.error(`Não foi possível abrir a cópia: ${motivo}.`);
    process.exit(1);
  }
}

const sql = neon(process.env.DIRECT_URL || process.env.DATABASE_URL);
const tabelas = (
  await sql`select table_name from information_schema.tables where table_schema = 'public' and table_type = 'BASE TABLE' and table_name <> 'RateLimit' order by 1`
).map((t) => t.table_name);
const ultima = await sql`select migration_name from "_prisma_migrations" where finished_at is not null order by finished_at desc limit 1`;

const geradaEm = new Date().toISOString();
mkdirSync("backups", { recursive: true });
const arquivo = `backups/backup-${geradaEm.slice(0, 10)}.lmbk`;
const saida = createWriteStream(arquivo, { mode: 0o600 });
const escrever = async (buf) => {
  if (!saida.write(buf)) await once(saida, "drain");
};

const sal = randomBytes(16);
const iv = randomBytes(12);
const cifra = createCipheriv("aes-256-gcm", chave(sal), iv);
await escrever(Buffer.concat([MAGICO, sal, iv]));
const linha = async (obj) => {
  const b = cifra.update(JSON.stringify(obj) + "\n", "utf8");
  if (b.length) await escrever(b);
};

const paraJson = (registro) => {
  for (const [k, v] of Object.entries(registro)) {
    if (v instanceof Uint8Array) registro[k] = { $bytes: Buffer.from(v).toString("base64") };
  }
  return registro;
};

await linha({ t: "inicio", formato: "lmbk2", geradaEm, migracao: ultima[0]?.migration_name ?? null, tabelas });
const contagem = {};
for (const tabela of tabelas) {
  const nome = `"${tabela.replace(/"/g, '""')}"`;
  const lote = tabela === "ClinicalPhoto" ? 10 : 500; // fotos em lotes pequenos
  let ultimoId = "";
  contagem[tabela] = 0;
  for (;;) {
    const linhas = await sql.query(`select * from ${nome} where "id" > $1 order by "id" limit ${lote}`, [ultimoId]);
    for (const r of linhas) {
      await linha({ t: "linha", tabela, dados: paraJson(r) });
      contagem[tabela]++;
    }
    if (linhas.length < lote) break;
    ultimoId = linhas.at(-1).id;
  }
}
await linha({ t: "fim", contagem });
const resto = cifra.final();
if (resto.length) await escrever(resto);
await escrever(cifra.getAuthTag());
saida.end();
await once(saida, "finish");

console.log(`Cópia cifrada gravada em ${arquivo}:`);
for (const [tabela, n] of Object.entries(contagem)) console.log(`  ${tabela.padEnd(20)} ${n}`);
console.log(`Confira com: npm run db:backup -- --verificar ${arquivo}`);

async function verificar(arquivo) {
  if (!arquivo) throw new Error("Informe o arquivo: npm run db:backup -- --verificar backups/ARQUIVO.lmbk");
  const tamanho = statSync(arquivo).size;
  const fd = openSync(arquivo, "r");
  const cabecalho = Buffer.alloc(MAGICO.length + 28);
  const etiqueta = Buffer.alloc(16);
  readSync(fd, cabecalho, 0, cabecalho.length, 0);
  readSync(fd, etiqueta, 0, 16, tamanho - 16);
  closeSync(fd);
  if (!cabecalho.subarray(0, MAGICO.length).equals(MAGICO)) throw new Error("Arquivo não é uma cópia deste sistema (lmbk2).");
  const sal = cabecalho.subarray(MAGICO.length, MAGICO.length + 16);
  const iv = cabecalho.subarray(MAGICO.length + 16, MAGICO.length + 28);
  const decifra = createDecipheriv("aes-256-gcm", chave(sal), iv);
  decifra.setAuthTag(etiqueta);

  let pendente = "";
  let inicio = null;
  let fim = null;
  const contadas = {};
  const processar = (texto) => {
    pendente += texto;
    let i;
    while ((i = pendente.indexOf("\n")) >= 0) {
      const obj = JSON.parse(pendente.slice(0, i));
      pendente = pendente.slice(i + 1);
      if (obj.t === "inicio") inicio = obj;
      else if (obj.t === "fim") fim = obj;
      else contadas[obj.tabela] = (contadas[obj.tabela] ?? 0) + 1;
    }
  };
  const entrada = createReadStream(arquivo, { start: cabecalho.length, end: tamanho - 17 });
  const texto = new StringDecoder("utf8"); // um acento pode ficar dividido entre dois pedaços
  for await (const pedaco of entrada) processar(texto.write(decifra.update(pedaco)));
  processar(texto.write(decifra.final()) + texto.end()); // lança erro se a senha estiver errada ou o arquivo tiver sido alterado

  if (!inicio || !fim) throw new Error("Cópia incompleta.");
  console.log(`Cópia de ${inicio.geradaEm} (migração ${inicio.migracao ?? "?"}), íntegra:`);
  for (const tabela of inicio.tabelas) {
    const n = contadas[tabela] ?? 0;
    const ok = n === fim.contagem[tabela] ? "" : `  (esperado ${fim.contagem[tabela]})`;
    console.log(`  ${tabela.padEnd(20)} ${n}${ok}`);
  }
}
