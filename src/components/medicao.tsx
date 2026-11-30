"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { track } from "@vercel/analytics";
import { CLINIC, toWhatsappDigits } from "@/lib/clinic";

const DIGITOS_CLINICA = toWhatsappDigits(CLINIC.phoneE164);

/*
 * Medição de audiência com o Vercel Web Analytics: sem cookies, agregada, sem identificar a pessoa
 * (descrita em /privacidade). O script vem do próprio domínio (/_vercel/insights), dentro da CSP.
 *
 * Conta também os cliques nos botões de WhatsApp da clínica, só com a página de origem. Nunca o texto da
 * mensagem: ele pode citar procedimento, e dado de saúde não vai para analytics (CLAUDE.md, LGPD).
 * O selo do desenvolvedor (outro número) não entra na conta.
 */
export function Medicao() {
  useEffect(() => {
    const aoClicar = (e: MouseEvent) => {
      const link = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.getAttribute("href") ?? "";
      if (/^https:\/\/(wa\.me|api\.whatsapp\.com)\//.test(href) && href.includes(DIGITOS_CLINICA)) {
        track("WhatsApp", { pagina: window.location.pathname });
      }
    };
    document.addEventListener("click", aoClicar, { capture: true });
    return () => document.removeEventListener("click", aoClicar, { capture: true });
  }, []);

  // Fora do /admin e do /portal: as telas com dados de pacientes não entram na medição
  return (
    <Analytics
      beforeSend={(evento) => (/^\/(admin|portal|login)(\/|$)/.test(new URL(evento.url).pathname) ? null : evento)}
    />
  );
}
