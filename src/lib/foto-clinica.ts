/*
 * Regras da foto clínica, sem dependência do Next (os testes importam este arquivo direto).
 *
 * O navegador reduz e converte a foto para JPEG antes de enviar (src/components/image-annotator.tsx), o que também
 * tira os metadados EXIF, como a localização do GPS. O servidor não confia nisso: confere o tipo pelos primeiros
 * bytes do arquivo e o tamanho final. A foto fica no banco (tabela ClinicalPhoto), em São Paulo.
 */

/** Tamanho máximo da foto já decodificada. A Vercel recusa corpo de requisição acima de 4,5 MB (base64 + JSON). */
export const FOTO_MAX_BYTES = 3 * 1024 * 1024

/** Maior lado da foto depois da redução feita no navegador. */
export const FOTO_LADO_MAXIMO = 1440

/** Qualidade do JPEG gerado no navegador. */
export const FOTO_QUALIDADE = 0.82

const DATA_URL = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/]+={0,2})$/

type Formato = "image/jpeg" | "image/png" | "image/webp"

/** Identifica o formato pelos primeiros bytes (assinatura), não pelo que o cliente declarou. */
export function formatoPelaAssinatura(bytes: Uint8Array): Formato | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg"
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return "image/png"
  const ascii = (inicio: number, fim: number) => String.fromCharCode(...bytes.subarray(inicio, fim))
  if (bytes.length >= 12 && ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp"
  return null
}

export type FotoLida =
  | { ok: true; mimeType: Formato; bytes: Uint8Array<ArrayBuffer> }
  | { ok: false; status: 400 | 413; erro: string }

/** Lê a data URL enviada pelo anotador e devolve os bytes, ou o motivo da recusa. */
export function lerFotoDataUrl(dataUrl: unknown): FotoLida {
  if (typeof dataUrl !== "string") return { ok: false, status: 400, erro: "Envie a foto." }

  // Limite antes de decodificar: o base64 tem cerca de 4/3 do tamanho do arquivo.
  if (dataUrl.length > Math.ceil((FOTO_MAX_BYTES * 4) / 3) + 64) {
    return { ok: false, status: 413, erro: "A foto ficou grande demais. Tente outra." }
  }

  const partes = DATA_URL.exec(dataUrl)
  if (!partes) return { ok: false, status: 400, erro: "Envie uma foto em JPG, PNG ou WEBP." }

  const bytes = new Uint8Array(Buffer.from(partes[2], "base64"))
  if (bytes.length === 0) return { ok: false, status: 400, erro: "A foto está vazia." }
  if (bytes.length > FOTO_MAX_BYTES) return { ok: false, status: 413, erro: "A foto ficou grande demais. Tente outra." }

  const formato = formatoPelaAssinatura(bytes)
  if (!formato || formato !== partes[1]) {
    return { ok: false, status: 400, erro: "O arquivo não é uma foto válida em JPG, PNG ou WEBP." }
  }

  return { ok: true, mimeType: formato, bytes }
}
