// Banco de testes local e descartável: um Postgres só desta máquina, sem senha, ouvindo apenas em 127.0.0.1.
// Nunca tem dados reais: começa vazio, recebe as migrations e o que você cadastrar testando.
//
//   npm run db:local              cria (na primeira vez), liga e aplica as migrations
//   npm run db:local -- parar     desliga
//   npm run db:local -- apagar    desliga e apaga tudo (recomeça do zero na próxima vez)
//   npm run dev:local             liga o banco e sobe o site (next dev) usando ele, sem mexer no .env
//
// Precisa dos programas do PostgreSQL (initdb, pg_ctl, psql). Procura em PG_BIN, nas pastas padrão do Windows
// (C:\Program Files\PostgreSQL\<versão>\bin) e no PATH. Os dados ficam em .banco-local/ (fora do git).
import { spawnSync, spawn } from "node:child_process";
import { existsSync, readdirSync, rmSync } from "node:fs";
import path from "node:path";

export const URL_LOCAL = "postgresql://teste@127.0.0.1:55432/luhmoura_teste";
const PORTA = "55432";
const DADOS = path.resolve(".banco-local", "dados");
const exe = (nome) => (process.platform === "win32" ? `${nome}.exe` : nome);

function binarios() {
  const candidatos = [];
  if (process.env.PG_BIN) candidatos.push(process.env.PG_BIN);
  const base = "C:\\Program Files\\PostgreSQL";
  if (existsSync(base)) {
    for (const v of readdirSync(base).sort((a, b) => Number(b) - Number(a))) candidatos.push(path.join(base, v, "bin"));
  }
  for (const dir of candidatos) if (existsSync(path.join(dir, exe("pg_ctl")))) return (n) => path.join(dir, exe(n));
  if (spawnSync(exe("pg_ctl"), ["--version"]).status === 0) return (n) => exe(n);
  throw new Error("Não achei o PostgreSQL. Instale (postgresql.org/download) ou defina PG_BIN com a pasta bin.");
}

const rodar = (cmd, args, opcoes = {}) => {
  const r = spawnSync(cmd, args, { encoding: "utf8", ...opcoes });
  return { ok: r.status === 0, saida: `${r.stdout ?? ""}${r.stderr ?? ""}` };
};

function ligado(bin) {
  return existsSync(DADOS) && rodar(bin("pg_ctl"), ["-D", DADOS, "status"]).ok;
}

export function ligarBanco() {
  const bin = binarios();
  if (!existsSync(DADOS)) {
    console.log("Criando o banco de testes local em .banco-local/ …");
    const r = rodar(bin("initdb"), ["-D", DADOS, "-U", "teste", "--auth=trust", "-E", "UTF8", "--locale=C"]);
    if (!r.ok) throw new Error(`initdb falhou:\n${r.saida}`);
  }
  if (!ligado(bin)) {
    // stdio "ignore": o processo do Postgres herdaria a saída e o script nunca terminaria (o log vai para log.txt)
    const log = path.join(DADOS, "..", "log.txt");
    const r = spawnSync(bin("pg_ctl"), ["-D", DADOS, "-o", `-p ${PORTA} -c listen_addresses=127.0.0.1`, "-l", log, "-w", "start"], { stdio: "ignore" });
    if (r.status !== 0) throw new Error(`Não consegui ligar o banco local (porta ${PORTA} ocupada?). Veja ${log}.`);
  }
  const existe = rodar(bin("psql"), ["-h", "127.0.0.1", "-p", PORTA, "-U", "teste", "-d", "postgres", "-tAc", "select 1 from pg_database where datname='luhmoura_teste'"]);
  if (!existe.saida.trim().startsWith("1")) {
    rodar(bin("psql"), ["-h", "127.0.0.1", "-p", PORTA, "-U", "teste", "-d", "postgres", "-c", "create database luhmoura_teste"]);
  }
  const env = { ...process.env, DATABASE_URL: URL_LOCAL, DIRECT_URL: URL_LOCAL };
  const m = rodar(process.execPath, [path.resolve("node_modules/prisma/build/index.js"), "migrate", "deploy"], { env });
  if (!m.ok) throw new Error(`Migrations falharam no banco local:\n${m.saida}`);
  console.log(`Banco de testes local ligado: ${URL_LOCAL}`);
  return env;
}

const acao = process.argv[2];
const ehPrincipal = process.argv[1] && path.resolve(process.argv[1]) === path.resolve("scripts/banco-local.mjs");

if (ehPrincipal) {
  try {
    if (acao === "parar" || acao === "apagar") {
      const bin = binarios();
      if (ligado(bin)) rodar(bin("pg_ctl"), ["-D", DADOS, "-w", "stop"]);
      if (acao === "apagar") rmSync(path.resolve(".banco-local"), { recursive: true, force: true });
      console.log(acao === "apagar" ? "Banco local desligado e apagado." : "Banco local desligado.");
    } else if (acao === "dev") {
      const env = ligarBanco();
      console.log("Subindo o site com o banco local (o .env continua apontando para a produção).");
      const filho = spawn(process.execPath, [path.resolve("node_modules/next/dist/bin/next"), "dev"], { env, stdio: "inherit" });
      filho.on("exit", (c) => process.exit(c ?? 0));
    } else {
      ligarBanco();
      console.log("Para usar com comandos do Prisma: defina DATABASE_URL e DIRECT_URL com esse endereço, só no terminal.");
    }
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    process.exit(1);
  }
}
