"use client";

import { useActionState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/lib/ui";
import { FORMAS_PAGAMENTO, STATUS_PAGAMENTO } from "@/lib/paciente";
import { Campo, Escolha } from "@/components/admin/campo";
import type { EstadoForm } from "@/app/admin/pacientes/actions";

type Props = {
  acao: (prev: EstadoForm, fd: FormData) => Promise<EstadoForm>;
  inicial?: Record<string, string>;
  rotuloBotao: string;
  /** Chamado depois de salvar (fecha o painel do formulário). */
  aoSalvar?: () => void;
  prefixo: string; // ids únicos quando há vários formulários na mesma página
};

export function PlanoForm({ acao, inicial = {}, rotuloBotao, aoSalvar, prefixo }: Props) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const v = estado.valores ?? inicial;
  const e = estado.erros ?? {};
  const avisado = useRef<EstadoForm | null>(null);

  useEffect(() => {
    if (estado.ok && avisado.current !== estado) {
      avisado.current = estado;
      aoSalvar?.();
    }
  }, [estado, aoSalvar]);

  const id = (n: string) => `${prefixo}-${n}`;

  return (
    <form action={enviar} className="space-y-4" noValidate>
      {estado.erroGeral && (
        <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{estado.erroGeral}</p>
      )}
      <Campo nome="name" id={id("name")} rotulo="Nome do plano" defaultValue={v.name} erro={e.name} placeholder="Criolipólise, 4 sessões" maxLength={120} autoComplete="off" />
      <div className="grid grid-cols-2 gap-3">
        <Campo nome="totalSessions" id={id("total")} rotulo="Sessões" defaultValue={v.totalSessions ?? "1"} erro={e.totalSessions} type="number" inputMode="numeric" min={1} max={100} />
        <Campo nome="completedSessions" id={id("feitas")} rotulo="Feitas" defaultValue={v.completedSessions ?? "0"} erro={e.completedSessions} type="number" inputMode="numeric" min={0} max={100} />
      </div>
      <Campo nome="totalAmount" id={id("valor")} rotulo="Valor total (R$)" defaultValue={v.totalAmount} erro={e.totalAmount} inputMode="decimal" placeholder="1.200,00" autoComplete="off" />
      <div className="grid gap-3 sm:grid-cols-2">
        <Escolha nome="paymentStatus" id={id("status")} rotulo="Pagamento" defaultValue={v.paymentStatus ?? "PENDING"} erro={e.paymentStatus} opcoes={STATUS_PAGAMENTO} />
        <Escolha nome="paymentType" id={id("forma")} rotulo="Forma" defaultValue={v.paymentType ?? ""} erro={e.paymentType} opcoes={{ "": "Não informada", ...FORMAS_PAGAMENTO }} />
      </div>
      <button type="submit" disabled={enviando} className={buttonClass({ block: true })}>
        {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
        {enviando ? "Salvando…" : rotuloBotao}
      </button>
    </form>
  );
}
