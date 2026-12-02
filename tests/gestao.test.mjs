import { test } from "node:test";
import assert from "node:assert/strict";
import {
  conflitos,
  diaDe,
  horaDe,
  intervaloDoMes,
  lerDadosBaixa,
  lerDadosHorario,
  lerDadosLote,
  lerDadosPagamento,
  loteFefo,
  mensagemConfirmacao,
  semaforo,
  situacaoValidade,
  somarDias,
  statusPagamento,
} from "../src/lib/gestao.ts";

test("horário de Brasília: grava em UTC e mostra no fuso da clínica", () => {
  const r = lerDadosHorario({ patientId: "p1", dia: "2026-12-10", hora: "14:30", durationMin: "60", service: "Avaliação" });
  assert.equal(r.ok, true);
  assert.equal(r.dados.startsAt.toISOString(), "2026-12-10T17:30:00.000Z");
  assert.equal(horaDe(r.dados.startsAt), "14:30");
  assert.equal(diaDe(new Date("2026-12-11T02:30:00Z")), "2026-12-10"); // 23:30 em Brasília ainda é dia 10
  assert.equal(somarDias("2026-12-31", 1), "2027-01-01");
});

test("horário: recusa hora fora do expediente, duração e serviço inválidos", () => {
  const r = lerDadosHorario({ patientId: "", dia: "2026-02-31", hora: "03:00", durationMin: "50", service: "x", location: "LUA" });
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.erros).sort(), ["dia", "durationMin", "hora", "location", "patientId", "service"]);
});

test("conflito: sobreposição conta; encostar não conta; cancelado e falta não contam", () => {
  const h = (id, iso, dur, status = "SCHEDULED") => ({ id, startsAt: new Date(iso), durationMin: dur, status });
  const existentes = [h("a", "2026-12-10T13:00:00Z", 60), h("b", "2026-12-10T15:00:00Z", 60, "CANCELED"), h("c", "2026-12-10T16:00:00Z", 30, "NO_SHOW")];
  assert.deepEqual(conflitos(new Date("2026-12-10T13:30:00Z"), 60, existentes).map((x) => x.id), ["a"]);
  assert.deepEqual(conflitos(new Date("2026-12-10T14:00:00Z"), 60, existentes), []); // começa quando o outro acaba
  assert.deepEqual(conflitos(new Date("2026-12-10T15:00:00Z"), 90, existentes), []);
  assert.deepEqual(conflitos(new Date("2026-12-10T13:30:00Z"), 60, existentes, "a"), []); // editando o próprio
});

test("mensagem de confirmação não leva o serviço (dado de saúde)", () => {
  const msg = mensagemConfirmacao("Maria da Silva", new Date("2026-12-10T17:30:00Z"), false);
  assert.match(msg, /^Olá, Maria!/);
  assert.match(msg, /14:30/);
  assert.doesNotMatch(msg, /criolip|toxina|preench/i);
});

test("estoque: semáforo, validade e lote que vence primeiro (FEFO)", () => {
  assert.equal(semaforo(0, 5), "critical");
  assert.equal(semaforo(5, 5), "warning");
  assert.equal(semaforo(6, 5), "ok");
  const hoje = new Date("2026-12-02T12:00:00Z");
  assert.equal(situacaoValidade(new Date("2026-12-01T12:00:00Z"), hoje), "vencido");
  assert.equal(situacaoValidade(new Date("2026-12-20T12:00:00Z"), hoje), "vence-em-30");
  assert.equal(situacaoValidade(new Date("2027-06-01T12:00:00Z"), hoje), "ok");
  const lotes = [
    { id: "velho-vencido", expiryDate: new Date("2026-11-01T12:00:00Z"), currentQuantity: 3 },
    { id: "vazio", expiryDate: new Date("2026-12-10T12:00:00Z"), currentQuantity: 0 },
    { id: "certo", expiryDate: new Date("2027-01-15T12:00:00Z"), currentQuantity: 2 },
    { id: "novo", expiryDate: new Date("2027-08-01T12:00:00Z"), currentQuantity: 10 },
  ];
  assert.equal(loteFefo(lotes, hoje)?.id, "certo");
});

test("estoque: lote e baixa validados; uso em paciente exige a paciente", () => {
  assert.equal(lerDadosLote({ lotNumber: "AB123", expiryDate: "2027-05-01", quantity: "10" }).ok, true);
  assert.equal(lerDadosLote({ lotNumber: "", expiryDate: "x", quantity: "0" }).ok, false);
  const semPaciente = lerDadosBaixa({ batchId: "l1", quantity: "1", reason: "USO_PACIENTE" });
  assert.equal(semPaciente.ok, false);
  assert.ok(semPaciente.erros.patientId);
  const perda = lerDadosBaixa({ batchId: "l1", quantity: "2", reason: "PERDA", patientId: "p1" });
  assert.equal(perda.ok, true);
  assert.equal(perda.dados.patientId, null); // paciente só fica registrada no uso
});

test("financeiro: situação vem da soma dos pagamentos", () => {
  assert.equal(statusPagamento(1600, 0), "PENDING");
  assert.equal(statusPagamento(1600, 400), "PARTIAL");
  assert.equal(statusPagamento(1600, 1600), "PAID");
  assert.equal(statusPagamento(1600, 1700), "PAID");
  const hoje = new Date("2026-12-02T12:00:00Z");
  assert.equal(lerDadosPagamento({ amount: "400,00", paidAt: "2026-12-02", method: "PIX" }, hoje).ok, true);
  const ruim = lerDadosPagamento({ amount: "0", paidAt: "2027-01-10", method: "FIADO" }, hoje);
  assert.deepEqual(Object.keys(ruim.erros).sort(), ["amount", "method", "paidAt"]);
  const dez = intervaloDoMes("2026-12");
  assert.equal(dez.inicio.toISOString(), "2026-12-01T03:00:00.000Z");
  assert.equal(dez.fim.toISOString(), "2027-01-01T03:00:00.000Z");
  assert.equal(intervaloDoMes("2026-13"), null);
});
