/** WhatsApp da clínica, com DDI, no formato que o wa.me exige. */
export const CLINIC_WHATSAPP = "5531985537919";

/** Validade do link de acesso ao portal enviado pela equipe. O link funciona uma única vez. */
export const ACCESS_LINK_TTL_HOURS = 24;

/** Link para conversar com a clínica no WhatsApp. Nunca coloque dados de saúde na mensagem. */
export function clinicWhatsappUrl(message?: string): string {
  const base = `https://wa.me/${CLINIC_WHATSAPP}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/**
 * Dados públicos da clínica. Use sempre daqui: o art. 9º da Res. CFBM 330/2020 exige nome e inscrição no conselho,
 * endereço e horário em toda divulgação, e o Decreto 7.962/2013 pede nome empresarial e CNPJ no site.
 *
 * Fontes (27/11/2026): CNPJ, razão social e nome fantasia do comprovante de inscrição no CNPJ; endereço, CEP, horário
 * de sábado e Instagram informados pela clínica. Antes de mudar, confira com o cartão CNPJ, a licença sanitária,
 * a certidão do CRBM-3 e o Perfil da Empresa no Google (o JSON-LD da home precisa bater com ele).
 */
export const CLINIC = {
  name: "Luh Moura Estética Avançada",
  /** Razão social do CNPJ (hoje MEI; muda com a transformação em sociedade limitada). */
  legalName: "Luciene da Silva Moura",
  cnpj: "49.643.920/0001-17",
  professional: "Dra. Luh Moura",
  /** "Biomédica esteta" só depois de confirmada a habilitação registrada no CRBM-3. */
  profession: "Biomédica",
  /** Número de inscrição da Dra. no CRBM-3. Enquanto estiver vazio, o site não mostra a linha do CRBM. */
  crbm: "" as string,
  /** Inscrição da empresa no CRBM-3 (existe só depois da saída do MEI). */
  crbmCompany: "" as string,
  address: {
    street: "Rua Flor d'Água, 407",
    district: "Jardim Montanhês",
    city: "Belo Horizonte",
    state: "MG",
    postalCode: "30810-310",
  },
  hours: [
    { label: "Segunda a sexta", value: "9h às 19h", days: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"], opens: "09:00", closes: "19:00" },
    { label: "Sábado", value: "8h às 18h", days: ["Saturday"], opens: "08:00", closes: "18:00" },
  ],
  phoneDisplay: "(31) 98553-7919",
  phoneE164: "+5531985537919",
  instagramUrl: "https://www.instagram.com/luhmoura_esteticaavancada/",
  instagramHandle: "@luhmoura_esteticaavancada",
} as const;

/** URL canônica do site (sem barra no fim). Use em metadataBase, robots, sitemap, JSON-LD e links absolutos. */
export const SITE_URL = (process.env.NEXT_PUBLIC_APP_URL ?? "https://luhmouraestetica.com.br").replace(/\/$/, "");

/** Endereço em uma linha, para rodapé, contato e dados estruturados. */
export const CLINIC_ADDRESS_LINE = `${CLINIC.address.street}, ${CLINIC.address.district}, ${CLINIC.address.city} (${CLINIC.address.state}), ${CLINIC.address.postalCode}`;

/** Link do Google Maps para o endereço da clínica (link comum, sem mapa embutido: não exige mudar a CSP). */
export const CLINIC_MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(CLINIC_ADDRESS_LINE)}`;

/** Converte um telefone brasileiro em dígitos com DDI 55 (ex.: "(31) 98553-7919" → "5531985537919"). */
export function toWhatsappDigits(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  return digits.length === 10 || digits.length === 11 ? `55${digits}` : digits;
}
