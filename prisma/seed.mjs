import "dotenv/config";
import readline from "node:readline";
import { randomBytes, scryptSync } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { PrismaNeon } from "@prisma/adapter-neon";

/*
 * Cria ou atualiza o usuário ADMIN (e-mail de ADMIN_EMAIL).
 * A senha vem de ADMIN_PASSWORD ou, se ela estiver vazia, é pedida no terminal sem aparecer na tela. Prefira a
 * segunda forma: senha gravada no .env fica em texto puro no disco. Rodar de novo troca a senha; a verificação em
 * duas etapas continua como estava (para liberar novo cadastro, use `npm run mfa:reset -- email`).
 */

const SCRYPT_KEY_LENGTH = 64;
const TAMANHO_MINIMO = 12;

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, SCRYPT_KEY_LENGTH);
  return `${salt}:${derived.toString("hex")}`;
}

function perguntarEscondido(pergunta) {
  return new Promise((resolve) => {
    process.stdout.write(pergunta);
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    rl._writeToOutput = () => {}; // não ecoa o que é digitado
    rl.question("", (resposta) => {
      rl.close();
      process.stdout.write("\n");
      resolve(resposta);
    });
  });
}

async function obterSenha() {
  if (process.env.ADMIN_PASSWORD) {
    console.log("Usando ADMIN_PASSWORD do .env. Depois de criar o usuário, apague a senha de lá.");
    return process.env.ADMIN_PASSWORD;
  }
  if (!process.stdin.isTTY) {
    throw new Error(
      "ADMIN_PASSWORD está vazia e este terminal não esconde a digitação. Rode no terminal do VS Code (PowerShell) ou no Windows Terminal."
    );
  }
  const senha = await perguntarEscondido(`Senha do administrador (mínimo de ${TAMANHO_MINIMO} caracteres): `);
  const repetida = await perguntarEscondido("Repita a senha: ");
  if (senha !== repetida) throw new Error("As senhas não conferem. Nada foi gravado.");
  return senha;
}

async function main() {
  const email = process.env.ADMIN_EMAIL;
  if (!email) {
    throw new Error("Defina ADMIN_EMAIL no arquivo .env antes de rodar o seed.");
  }

  const password = await obterSenha();
  if (password.length < TAMANHO_MINIMO) {
    throw new Error(`A senha precisa de pelo menos ${TAMANHO_MINIMO} caracteres. Nada foi gravado.`);
  }

  const adapter = new PrismaNeon({ connectionString: process.env.DATABASE_URL });
  const db = new PrismaClient({ adapter });

  const passwordHash = hashPassword(password);

  const admin = await db.user.upsert({
    where: { email },
    update: { passwordHash, role: "ADMIN" },
    create: { name: "Administrador", email, passwordHash, role: "ADMIN" },
  });

  console.log(`Usuário ADMIN pronto: ${admin.email}`);
  console.log("No primeiro login, o sistema leva ao cadastro da verificação em duas etapas.");

  await db.$disconnect();
}

main().catch(async (error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
