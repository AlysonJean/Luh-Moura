// Regras do proxy (authConfig.authorized): quem entra em cada área, e a verificação em duas etapas da equipe.
import { test } from "node:test";
import assert from "node:assert/strict";
import { authConfig, PAGINA_MFA } from "../src/lib/auth.config.ts";

const decide = (caminho, user) =>
  authConfig.callbacks.authorized({ auth: user ? { user } : null, request: { nextUrl: new URL(`https://luhmouraestetica.com.br${caminho}`) } });
const destino = (r) => (r instanceof Response ? new URL(r.headers.get("location")).pathname : r);

test("páginas públicas abertas para todos", () => {
  for (const p of ["/", "/procedimentos", "/privacidade", "/login"]) assert.equal(decide(p, null), true);
});

test("sem login: /admin e /portal barrados", () => {
  for (const p of ["/admin", "/admin/evolution", PAGINA_MFA, "/portal", "/portal/consent"]) assert.equal(decide(p, null), false, p);
});

test("paciente: portal sim, admin não", () => {
  const paciente = { role: "PATIENT", mfa: false };
  assert.equal(decide("/portal", paciente), true);
  assert.equal(decide("/admin", paciente), false);
  assert.equal(decide(PAGINA_MFA, paciente), false);
});

test("equipe sem verificação em duas etapas: só a página de ativação", () => {
  for (const role of ["ADMIN", "ASSISTANT"]) {
    const u = { role, mfa: false };
    assert.equal(destino(decide("/admin", u)), PAGINA_MFA);
    assert.equal(destino(decide("/admin/evolution", u)), PAGINA_MFA);
    assert.equal(destino(decide("/portal", u)), PAGINA_MFA);
    assert.equal(decide(PAGINA_MFA, u), true);
  }
});

test("equipe verificada: admin e portal", () => {
  const u = { role: "ADMIN", mfa: true };
  for (const p of ["/admin", "/admin/evolution", PAGINA_MFA, "/portal"]) assert.equal(decide(p, u), true, p);
});

test("callbacks levam papel e verificação do login para a sessão", async () => {
  const token = await authConfig.callbacks.jwt({ token: { sub: "u1" }, user: { role: "ADMIN", mfa: true } });
  assert.equal(token.role, "ADMIN");
  assert.equal(token.mfa, true);
  const semMfa = await authConfig.callbacks.jwt({ token: { sub: "u2" }, user: { role: "PATIENT" } });
  assert.equal(semMfa.mfa, false);
  const sessao = await authConfig.callbacks.session({ session: { user: {} }, token });
  assert.deepEqual([sessao.user.id, sessao.user.role, sessao.user.mfa], ["u1", "ADMIN", true]);
});
