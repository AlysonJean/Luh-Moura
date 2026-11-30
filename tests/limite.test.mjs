// Limite de tentativas: a reserva em memória (o limite principal fica no banco, tabela RateLimit).
import { test } from "node:test";
import assert from "node:assert/strict";
import { checkRateLimitMemoria } from "../src/lib/rate-limit.ts";

test("deixa até o limite, barra depois e libera quando a janela vence", () => {
  const t0 = 1_000_000;
  for (let i = 0; i < 5; i++) assert.equal(checkRateLimitMemoria("k1", 5, 60_000, t0 + i), true, `tentativa ${i + 1}`);
  assert.equal(checkRateLimitMemoria("k1", 5, 60_000, t0 + 10), false);
  assert.equal(checkRateLimitMemoria("k2", 5, 60_000, t0 + 10), true, "chaves separadas");
  assert.equal(checkRateLimitMemoria("k1", 5, 60_000, t0 + 60_001), true, "janela nova");
});
