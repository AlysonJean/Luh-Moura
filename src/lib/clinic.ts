/** WhatsApp da clínica, com DDI, no formato que o wa.me exige. */
export const CLINIC_WHATSAPP = "5531985537919";

/** Validade do link de acesso ao portal enviado pela equipe. O link funciona uma única vez. */
export const ACCESS_LINK_TTL_HOURS = 24;

/** Link para conversar com a clínica no WhatsApp. Nunca coloque dados de saúde na mensagem. */
export function clinicWhatsappUrl(message?: string): string {
  const base = `https://wa.me/${CLINIC_WHATSAPP}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Converte um telefone brasileiro em dígitos com DDI 55 (ex.: "(31) 98553-7919" → "5531985537919"). */
export function toWhatsappDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}
