"use client";

import { useState } from "react";
import { KeyRound, Loader2, MessageCircle } from "lucide-react";
import { buttonClass } from "@/lib/ui";

interface PatientAccessLinkButtonProps {
  patientId: string;
  patientName: string;
}

const timeFormatter = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });

/** Gera o link de acesso ao portal e abre o WhatsApp da equipe com a mensagem pronta para a paciente. */
export function PatientAccessLinkButton({ patientId, patientName }: PatientAccessLinkButtonProps) {
  const [state, setState] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [link, setLink] = useState<{ whatsappLink: string; expiresAt: string } | null>(null);
  const firstName = patientName.split(" ")[0];

  async function generate() {
    setState("loading");
    try {
      const res = await fetch(`/api/admin/patients/${patientId}/access-link`, { method: "POST" });
      if (!res.ok) throw new Error("Falha ao gerar link");
      setLink(await res.json());
      setState("ready");
    } catch {
      setState("error");
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="space-y-1">
        <p className="text-sm font-medium">Acesso ao portal</p>
        <p className="text-xs text-muted-foreground">
          {state === "ready" && link
            ? `Link pronto para ${firstName}, válido até ${timeFormatter.format(new Date(link.expiresAt))}. Envie pelo WhatsApp da clínica.`
            : state === "error"
              ? "Não foi possível gerar o link. Tente de novo."
              : `Gera um link de uso único para ${firstName} entrar no portal. Gerar outro cancela o anterior.`}
        </p>
      </div>

      {state === "ready" && link ? (
        <a
          href={link.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClass({ size: "sm", className: "shrink-0" })}
        >
          <MessageCircle className="h-4 w-4" />
          Enviar no WhatsApp
        </a>
      ) : (
        <button
          type="button"
          onClick={generate}
          disabled={state === "loading"}
          className={buttonClass({ size: "sm", className: "shrink-0" })}
        >
          {state === "loading" ? <Loader2 className="h-4 w-4 animate-spin" /> : <KeyRound className="h-4 w-4" />}
          {state === "loading" ? "Gerando..." : "Gerar link de acesso"}
        </button>
      )}
    </div>
  );
}
