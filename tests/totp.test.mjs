// Verificação em duas etapas: vetores oficiais do RFC 6238 (apêndice B) e a cifra do segredo no banco.
import { test } from "node:test";
import assert from "node:assert/strict";
import { base32Decode, base32Encode, cifrar, decifrar, gerarSegredo, hotp, linkOtpauth, verificarCodigo } from "../src/lib/totp-core.ts";

const SEGREDO_RFC = Buffer.from("12345678901234567890"); // chave SHA-1 do RFC 6238
const B32_RFC = base32Encode(SEGREDO_RFC);

test("vetores do RFC 6238 (6 últimos dígitos)", () => {
  const vetores = [
    [59, "287082"],
    [1111111109, "081804"],
    [1111111111, "050471"],
    [1234567890, "005924"],
    [2000000000, "279037"],
    [20000000000, "353130"],
  ];
  for (const [t, esperado] of vetores) assert.equal(hotp(SEGREDO_RFC, Math.floor(t / 30)), esperado, `t=${t}`);
});

test("base32 vai e volta", () => {
  assert.deepEqual(base32Decode(B32_RFC), SEGREDO_RFC);
  assert.deepEqual(base32Decode("gezd gnbv-gy3t qojq"), base32Decode("GEZDGNBVGY3TQOJQ"));
  assert.throws(() => base32Decode("1189"));
  assert.match(gerarSegredo(), /^[A-Z2-7]{32}$/);
});

test("aceita o código atual e um passo de diferença; recusa dois passos e lixo", () => {
  const t = 1234567890 * 1000;
  assert.equal(verificarCodigo(B32_RFC, "005924", t), Math.floor(1234567890 / 30));
  const anterior = hotp(SEGREDO_RFC, Math.floor(1234567890 / 30) - 1);
  const doisAntes = hotp(SEGREDO_RFC, Math.floor(1234567890 / 30) - 2);
  assert.notEqual(verificarCodigo(B32_RFC, anterior, t), null);
  assert.equal(verificarCodigo(B32_RFC, doisAntes, t), null);
  assert.equal(verificarCodigo(B32_RFC, "000000", t), null);
  assert.equal(verificarCodigo(B32_RFC, "12345", t), null);
  assert.equal(verificarCodigo(B32_RFC, "abcdef", t), null);
  assert.equal(verificarCodigo(B32_RFC, "005 924", t), Math.floor(1234567890 / 30));
});

test("cifra do segredo: abre com a chave certa, falha com outra e com o pacote adulterado", () => {
  const pacote = cifrar("SEGREDO", "chave-do-servidor");
  assert.match(pacote, /^v1\./);
  assert.notEqual(cifrar("SEGREDO", "chave-do-servidor"), pacote, "IV aleatório a cada cifra");
  assert.equal(decifrar(pacote, "chave-do-servidor"), "SEGREDO");
  assert.throws(() => decifrar(pacote, "outra-chave"));
  const partes = pacote.split(".");
  partes[3] = Buffer.from("XXXXXXX").toString("base64url");
  assert.throws(() => decifrar(partes.join("."), "chave-do-servidor"));
});

test("link otpauth para o aplicativo", () => {
  const link = linkOtpauth("JBSWY3DPEHPK3PXP", "equipe@clinica.com", "Luh Moura Estética");
  assert.ok(link.startsWith("otpauth://totp/Luh%20Moura%20Est%C3%A9tica%3Aequipe%40clinica.com?"));
  assert.match(link, /secret=JBSWY3DPEHPK3PXP/);
  assert.match(link, /period=30/);
});
