import Link from "next/link";
import { Instagram, MapPin, Clock, Phone } from "lucide-react";
import { Logo } from "@/components/logo";
import { SeloScript } from "@/components/selo-script";
import { WhatsappIcon } from "@/components/whatsapp-icon";
import { CLINIC, CLINIC_MAPS_URL, clinicWhatsappUrl } from "@/lib/clinic";

const LINKS = [
  { href: "/procedimentos", label: "Procedimentos" },
  { href: "/criolipolise-em-casa", label: "Criolipólise em casa" },
  { href: "/tecnologia", label: "Tecnologia" },
  { href: "/metodologia", label: "Metodologia" },
  { href: "/quem-somos", label: "Quem somos" },
  { href: "/duvidas-frequentes", label: "Dúvidas frequentes" },
  { href: "/contato", label: "Contato" },
  { href: "/privacidade", label: "Privacidade" },
];

/**
 * Rodapé de todas as páginas públicas, com os dados que o art. 9º da Res. CFBM 330/2020 exige em toda divulgação
 * (nome e inscrição da profissional, endereço e horário) e os do Decreto 7.962/2013 (nome empresarial e CNPJ).
 * Mobile-first: uma coluna no celular, com os links em duas colunas para encurtar a rolagem.
 */
export function SiteFooter() {
  const crbm = CLINIC.crbm ? `, CRBM-3 nº ${CLINIC.crbm}` : "";
  const crbmCompany = CLINIC.crbmCompany ? ` · Inscrição CRBM-3 nº ${CLINIC.crbmCompany}` : "";

  return (
    <footer className="border-t border-border bg-background pb-10 pt-16 sm:pt-24">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 sm:px-8 md:grid-cols-12 md:gap-10">
        <div className="space-y-6 md:col-span-4">
          {/* 144px até lg (cabe na coluna de 208px em md) e 180px no desktop, onde o descritor "Estética Avançada" fica legível */}
          <Logo variant="vertical" className="h-36 lg:h-[180px]" />
          <p className="max-w-sm text-sm font-light leading-relaxed text-muted">
            Estética avançada com avaliação individual e respeito à sua naturalidade.
          </p>
          <div className="flex gap-3">
            <a
              href={CLINIC.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${CLINIC.instagramHandle} (abre em nova aba)`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary-ink"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href={clinicWhatsappUrl("Olá! Gostaria de agendar uma avaliação.")}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Falar com a clínica no WhatsApp (abre em nova aba)"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-border text-muted transition-colors hover:border-primary hover:text-primary-ink"
            >
              <WhatsappIcon className="h-4 w-4" />
            </a>
          </div>
        </div>

        <nav aria-label="Rodapé" className="space-y-4 md:col-span-3">
          <h2 className="eyebrow">Navegação</h2>
          <ul className="grid grid-cols-2 gap-x-6 md:grid-cols-1">
            {LINKS.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="flex min-h-11 items-center text-sm text-muted transition-colors hover:text-foreground">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="space-y-5 text-sm md:col-span-5">
          <h2 className="eyebrow">Atendimento</h2>
          <a href={CLINIC_MAPS_URL} target="_blank" rel="noopener noreferrer" className="flex min-h-11 items-start gap-3 text-foreground transition-colors hover:text-primary-ink">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
            <span>
              {CLINIC.address.street}, {CLINIC.address.district}
              <br />
              {CLINIC.address.city} ({CLINIC.address.state}) · <span className="whitespace-nowrap">CEP {CLINIC.address.postalCode}</span>
              <span className="sr-only"> (abre o mapa em nova aba)</span>
            </span>
          </a>
          <div className="flex items-start gap-3">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-primary-ink" />
            <ul className="space-y-1">
              {CLINIC.hours.map((h) => (
                <li key={h.label}>
                  <span className="text-foreground">{h.label}:</span> <span className="text-muted">{h.value}</span>
                </li>
              ))}
              <li className="text-muted">Com hora marcada. Alguns procedimentos, como a criolipólise, também podem ser feitos em casa.</li>
            </ul>
          </div>
          <a href={`tel:${CLINIC.phoneE164}`} className="flex min-h-11 items-center gap-3 text-foreground transition-colors hover:text-primary-ink">
            <Phone className="h-4 w-4 shrink-0 text-primary-ink" />
            {CLINIC.phoneDisplay}
          </a>
        </div>
      </div>

      {/* Identificação obrigatória: profissional, empresa e CNPJ */}
      <div className="mx-auto mt-12 max-w-7xl space-y-2 border-t border-border px-5 pt-8 text-xs leading-relaxed text-muted sm:px-8">
        <p>
          Profissional responsável: {CLINIC.professional}, {CLINIC.profession.toLowerCase()}
          {crbm}.
        </p>
        <p>
          {CLINIC.name} · {CLINIC.legalName} · <span className="whitespace-nowrap">CNPJ {CLINIC.cnpj}</span>
          {crbmCompany}
        </p>
        <p>
          As indicações dependem de avaliação individual. Todo procedimento tem contraindicações e pode causar efeitos adversos, e os resultados variam de pessoa
          para pessoa.
        </p>
        <p>Ilustrações decorativas criadas com inteligência artificial. Elas não mostram pacientes nem resultados.</p>
      </div>

      <div className="mx-auto mt-8 flex max-w-7xl flex-col items-start gap-4 px-5 sm:px-8 md:flex-row md:items-center md:justify-between">
        <p className="text-xs font-medium uppercase tracking-[0.24em] text-muted">© 2026 {CLINIC.name}</p>
        <x-selo className="text-xs text-muted">
          <a href="https://wa.me/5531935027635" target="_blank" rel="noopener noreferrer" style={{ color: "inherit" }}>
            Desenvolvido por X Soluções Digitais
          </a>
        </x-selo>
        <SeloScript />
      </div>
    </footer>
  );
}
