import { test } from "node:test";
import assert from "node:assert/strict";
import { FOTO_MAX_BYTES, formatoPelaAssinatura, lerFotoDataUrl } from "../src/lib/foto-clinica.ts";

const JPEG = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46]);
const PNG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const WEBP = Buffer.concat([Buffer.from("RIFF"), Buffer.from([1, 0, 0, 0]), Buffer.from("WEBPVP8 ")]);
const dataUrl = (tipo, bytes) => `data:${tipo};base64,${bytes.toString("base64")}`;

test("reconhece JPEG, PNG e WEBP pelos primeiros bytes", () => {
  assert.equal(formatoPelaAssinatura(JPEG), "image/jpeg");
  assert.equal(formatoPelaAssinatura(PNG), "image/png");
  assert.equal(formatoPelaAssinatura(WEBP), "image/webp");
  assert.equal(formatoPelaAssinatura(Buffer.from("GIF89a")), null);
  assert.equal(formatoPelaAssinatura(Buffer.from("<svg onload=alert(1)>")), null);
});

test("aceita foto válida e devolve os bytes", () => {
  const r = lerFotoDataUrl(dataUrl("image/jpeg", JPEG));
  assert.equal(r.ok, true);
  assert.equal(r.mimeType, "image/jpeg");
  assert.deepEqual(Buffer.from(r.bytes), JPEG);
});

test("recusa tipo declarado diferente do conteúdo real", () => {
  const r = lerFotoDataUrl(dataUrl("image/jpeg", PNG));
  assert.equal(r.ok, false);
  assert.equal(r.status, 400);
});

test("recusa o que não é foto: SVG, GIF, texto, URL externa, valor vazio", () => {
  for (const entrada of [
    dataUrl("image/svg+xml", Buffer.from("<svg/>")),
    dataUrl("image/gif", Buffer.from("GIF89a")),
    dataUrl("image/jpeg", Buffer.from("isto não é uma foto")),
    "https://res.cloudinary.com/demo/image/upload/sample.jpg",
    "",
    undefined,
    42,
  ]) {
    const r = lerFotoDataUrl(entrada);
    assert.equal(r.ok, false, String(entrada).slice(0, 40));
    assert.equal(r.status, 400);
  }
});

test("recusa foto acima do limite com 413", () => {
  const grande = Buffer.concat([JPEG, Buffer.alloc(FOTO_MAX_BYTES)]);
  const r = lerFotoDataUrl(dataUrl("image/jpeg", grande));
  assert.equal(r.ok, false);
  assert.equal(r.status, 413);
});
