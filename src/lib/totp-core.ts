import { createCipheriv, createDecipheriv, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto"

/*
 * Verificação em duas etapas da equipe: TOTP (RFC 6238), o mesmo padrão do Google Authenticator,
 * Microsoft Authenticator, 1Password etc. Código de 6 dígitos, passo de 30 s, HMAC-SHA1.
 *
 * Funções puras, sem "server-only" e sem alias de import, para os testes (tests/) rodarem direto no Node.
 * O app usa src/lib/totp.ts, que tira a chave de cifra do segredo do Auth.js.
 */

export const PASSO_SEGUNDOS = 30
export const DIGITOS = 6
const ALFABETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"

export function base32Encode(buf: Uint8Array): string {
  let bits = 0
  let valor = 0
  let saida = ""
  for (const byte of buf) {
    valor = (valor << 8) | byte
    bits += 8
    while (bits >= 5) {
      saida += ALFABETO[(valor >>> (bits - 5)) & 31]
      bits -= 5
    }
  }
  if (bits > 0) saida += ALFABETO[(valor << (5 - bits)) & 31]
  return saida
}

export function base32Decode(texto: string): Buffer {
  const limpo = texto.toUpperCase().replace(/[\s=-]/g, "")
  let bits = 0
  let valor = 0
  const bytes: number[] = []
  for (const c of limpo) {
    const i = ALFABETO.indexOf(c)
    if (i < 0) throw new Error("Segredo base32 inválido")
    valor = (valor << 5) | i
    bits += 5
    if (bits >= 8) {
      bytes.push((valor >>> (bits - 8)) & 255)
      bits -= 8
    }
  }
  return Buffer.from(bytes)
}

/** Segredo novo de 160 bits (o tamanho recomendado pelo RFC 4226), em base32. */
export function gerarSegredo(): string {
  return base32Encode(randomBytes(20))
}

/** HOTP (RFC 4226): código de 6 dígitos para um contador. */
export function hotp(segredo: Buffer, contador: number): string {
  const msg = Buffer.alloc(8)
  msg.writeBigUInt64BE(BigInt(contador))
  const hmac = createHmac("sha1", segredo).update(msg).digest()
  const offset = hmac[hmac.length - 1] & 0x0f
  const numero = (hmac.readUInt32BE(offset) & 0x7fffffff) % 10 ** DIGITOS
  return String(numero).padStart(DIGITOS, "0")
}

export function passoAtual(agoraMs = Date.now()): number {
  return Math.floor(agoraMs / 1000 / PASSO_SEGUNDOS)
}

/**
 * Confere um código aceitando um passo antes e um depois (relógio do celular adiantado ou atrasado até 30 s).
 * Devolve o passo que bateu, para gravar e recusar o mesmo código depois, ou null.
 */
export function verificarCodigo(segredoBase32: string, codigo: string, agoraMs = Date.now(), janela = 1): number | null {
  const digitado = codigo.replace(/\s/g, "")
  if (!new RegExp(`^\\d{${DIGITOS}}$`).test(digitado)) return null
  const segredo = base32Decode(segredoBase32)
  const atual = passoAtual(agoraMs)
  let achou: number | null = null
  // Percorre a janela inteira sem sair no meio, para o tempo de resposta não revelar qual passo bateu
  for (let d = -janela; d <= janela; d++) {
    const esperado = Buffer.from(hotp(segredo, atual + d))
    if (timingSafeEqual(esperado, Buffer.from(digitado)) && achou === null) achou = atual + d
  }
  return achou
}

/** Link que o aplicativo autenticador lê pelo QR code. */
export function linkOtpauth(segredoBase32: string, conta: string, emissor: string): string {
  const rotulo = encodeURIComponent(`${emissor}:${conta}`)
  const params = new URLSearchParams({ secret: segredoBase32, issuer: emissor, algorithm: "SHA1", digits: String(DIGITOS), period: String(PASSO_SEGUNDOS) })
  return `otpauth://totp/${rotulo}?${params.toString()}`
}

/* Cifra do segredo no banco: AES-256-GCM com chave derivada (HKDF-SHA256) de um segredo do servidor. */

function chaveDe(segredoServidor: string): Buffer {
  return Buffer.from(hkdfSync("sha256", segredoServidor, "luh-moura-totp", "totp-secret-v1", 32))
}

export function cifrar(texto: string, segredoServidor: string): string {
  const iv = randomBytes(12)
  const cifra = createCipheriv("aes-256-gcm", chaveDe(segredoServidor), iv)
  const dados = Buffer.concat([cifra.update(texto, "utf8"), cifra.final()])
  return ["v1", iv.toString("base64url"), cifra.getAuthTag().toString("base64url"), dados.toString("base64url")].join(".")
}

export function decifrar(pacote: string, segredoServidor: string): string {
  const [versao, iv, tag, dados] = pacote.split(".")
  if (versao !== "v1" || !iv || !tag || !dados) throw new Error("Formato de segredo cifrado desconhecido")
  const decifra = createDecipheriv("aes-256-gcm", chaveDe(segredoServidor), Buffer.from(iv, "base64url"))
  decifra.setAuthTag(Buffer.from(tag, "base64url"))
  return Buffer.concat([decifra.update(Buffer.from(dados, "base64url")), decifra.final()]).toString("utf8")
}
