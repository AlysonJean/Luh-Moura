import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatarWhatsapp,
  idadeEm,
  lerDadosPaciente,
  lerDadosPlano,
  lerData,
  lerValor,
  normalizarWhatsapp,
  validarCpf,
} from "../src/lib/paciente.ts";

const HOJE = new Date(Date.UTC(2026, 11, 1, 12));

test("WhatsApp: aceita celular e fixo com ou sem 55 e máscara; recusa o resto", () => {
  assert.equal(normalizarWhatsapp("(31) 98553-7919"), "+5531985537919");
  assert.equal(normalizarWhatsapp("+55 31 98553-7919"), "+5531985537919");
  assert.equal(normalizarWhatsapp("3133334444"), "+553133334444");
  assert.equal(normalizarWhatsapp("31 88553-7919"), null); // celular sem o 9
  assert.equal(normalizarWhatsapp("(01) 98553-7919"), null); // DDD inválido
  assert.equal(normalizarWhatsapp("12345"), null);
  assert.equal(normalizarWhatsapp(undefined), null);
  assert.equal(formatarWhatsapp("+5531985537919"), "(31) 98553-7919");
});

test("CPF: confere os dígitos verificadores", () => {
  assert.equal(validarCpf("529.982.247-25"), "52998224725");
  assert.equal(validarCpf("52998224724"), null);
  assert.equal(validarCpf("111.111.111-11"), null);
  assert.equal(validarCpf("123"), null);
});

test("datas: recusa dia inexistente; idade conta o aniversário", () => {
  assert.equal(lerData("2026-02-31"), null);
  assert.equal(lerData("01/02/2000"), null);
  assert.equal(idadeEm(lerData("2008-12-02"), HOJE), 17);
  assert.equal(idadeEm(lerData("2008-12-01"), HOJE), 18);
});

test("paciente: só nome e WhatsApp são obrigatórios", () => {
  const r = lerDadosPaciente({ name: "  Maria   da Silva ", whatsapp: "31985537919" }, HOJE);
  assert.equal(r.ok, true);
  assert.equal(r.dados.name, "Maria da Silva");
  assert.equal(r.dados.whatsapp, "+5531985537919");
  assert.equal(r.dados.cpf, null);
  assert.equal(r.dados.guardianName, null);
});

test("paciente: aponta cada campo inválido", () => {
  const r = lerDadosPaciente({ name: "M", whatsapp: "1", email: "x@", cpf: "123", birthDate: "2099-01-01" }, HOJE);
  assert.equal(r.ok, false);
  assert.deepEqual(Object.keys(r.erros).sort(), ["birthDate", "cpf", "email", "name", "whatsapp"]);
});

test("paciente menor de idade exige o responsável legal (LGPD, art. 14)", () => {
  const sem = lerDadosPaciente({ name: "Ana Souza", whatsapp: "31985537919", birthDate: "2010-05-10" }, HOJE);
  assert.equal(sem.ok, false);
  assert.ok(sem.erros.guardianName);
  const com = lerDadosPaciente({ name: "Ana Souza", whatsapp: "31985537919", birthDate: "2010-05-10", guardianName: "Carla Souza" }, HOJE);
  assert.equal(com.ok, true);
  assert.equal(com.dados.guardianName, "Carla Souza");
});

test("valor em reais: aceita os formatos usuais", () => {
  assert.equal(lerValor("1.200,50"), "1200.50");
  assert.equal(lerValor("R$ 980"), "980.00");
  assert.equal(lerValor("1200.5"), "1200.50");
  assert.equal(lerValor("12,345,6"), null);
  assert.equal(lerValor("-10"), null);
});

test("plano: sessões feitas não passam do total; situação e forma válidas", () => {
  const ok = lerDadosPlano({ name: "Criolipólise, 4 sessões", totalSessions: "4", completedSessions: "1", totalAmount: "1.600,00", paymentStatus: "PARTIAL", paymentType: "PIX" });
  assert.equal(ok.ok, true);
  assert.equal(ok.dados.totalAmount, "1600.00");
  const ruim = lerDadosPlano({ name: "X", totalSessions: "2", completedSessions: "3", totalAmount: "abc", paymentStatus: "FIADO" });
  assert.equal(ruim.ok, false);
  assert.deepEqual(Object.keys(ruim.erros).sort(), ["completedSessions", "name", "paymentStatus", "totalAmount"]);
});
