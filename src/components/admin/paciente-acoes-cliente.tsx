"use client";

import { useActionState, useState } from "react";
import { Image as ImageIcon, Loader2, Pencil, Plus, Wallet, X } from "lucide-react";
import { buttonClass } from "@/lib/ui";
import { PlanoForm } from "@/components/admin/plano-form";
import { Campo, Escolha } from "@/components/admin/campo";
import { METODOS } from "@/lib/gestao";
import type { EstadoForm } from "@/app/admin/pacientes/actions";

type Acao = (prev: EstadoForm, fd: FormData) => Promise<EstadoForm>;

/** Botão que abre o formulário de novo plano e fecha sozinho depois de salvar. */
export function NovoPlano({ acao }: { acao: Acao }) {
  const [aberto, setAberto] = useState(false);
  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className={buttonClass({ variant: "outline", block: true })}>
        <Plus className="h-4 w-4" /> Novo plano
      </button>
    );
  }
  return (
    <div className="space-y-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <p className="font-medium">Novo plano de tratamento</p>
        <button type="button" onClick={() => setAberto(false)} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:text-foreground">
          <X className="h-5 w-5" />
        </button>
      </div>
      <PlanoForm acao={acao} rotuloBotao="Criar plano" prefixo="novo" aoSalvar={() => setAberto(false)} />
    </div>
  );
}

/** Edição de um plano existente, recolhida por padrão. */
export function EditarPlano({ acao, inicial, prefixo }: { acao: Acao; inicial: Record<string, string>; prefixo: string }) {
  const [aberto, setAberto] = useState(false);
  return aberto ? (
    <div className="mt-3 space-y-3 border-t border-border pt-3">
      <PlanoForm acao={acao} inicial={inicial} rotuloBotao="Salvar plano" prefixo={prefixo} aoSalvar={() => setAberto(false)} />
      <button type="button" onClick={() => setAberto(false)} className={buttonClass({ variant: "ghost", block: true })}>
        Cancelar
      </button>
    </div>
  ) : (
    <button type="button" onClick={() => setAberto(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary-ink hover:underline">
      <Pencil className="h-4 w-4" /> Editar
    </button>
  );
}

/*
 * A foto clínica só é pedida ao servidor quando a equipe toca em "Ver foto": cada visualização gera um registro
 * de auditoria (VIEW_MEDICAL_PHOTO) e a lista não baixa fotos que ninguém vai olhar.
 */
export function FotoSobDemanda({ registroId, descricao }: { registroId: string; descricao: string }) {
  const [ver, setVer] = useState(false);
  return ver ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/api/medical-records/${registroId}/photo`} alt={descricao} className="mt-3 h-auto max-w-full rounded-xl border border-border" />
  ) : (
    <button type="button" onClick={() => setVer(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary-ink hover:underline">
      <ImageIcon className="h-4 w-4" /> Ver foto
    </button>
  );
}

/** Registra um pagamento recebido. A situação do plano (pendente, parcial, pago) é recalculada no servidor. */
export function RegistrarPagamento({ acao, prefixo, sugestao }: { acao: Acao; prefixo: string; sugestao: string }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  // Guarda o estado do momento em que abriu: um salvamento novo (ok) fecha o formulário sozinho
  const [abertoEm, setAbertoEm] = useState<EstadoForm | undefined>(undefined);
  const aberto = abertoEm !== undefined && !(estado.ok && estado !== abertoEm);
  const setAberto = (abrir: boolean) => setAbertoEm(abrir ? estado : undefined);
  const v = estado.valores ?? {};
  const e = estado.erros ?? {};
  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm text-primary-ink hover:underline">
        <Wallet className="h-4 w-4" /> Registrar pagamento
      </button>
    );
  }
  return (
    <form action={enviar} className="mt-3 w-full space-y-4 border-t border-border pt-3" noValidate>
      {estado.erroGeral && <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{estado.erroGeral}</p>}
      <div className="grid gap-3 sm:grid-cols-3">
        <Campo nome="amount" id={`${prefixo}-valor`} rotulo="Valor (R$)" defaultValue={v.amount ?? sugestao} erro={e.amount} inputMode="decimal" autoComplete="off" />
        <Campo nome="paidAt" id={`${prefixo}-data`} rotulo="Data" defaultValue={v.paidAt ?? new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" })} erro={e.paidAt} type="date" />
        <Escolha nome="method" id={`${prefixo}-forma`} rotulo="Forma" defaultValue={v.method ?? "PIX"} erro={e.method} opcoes={METODOS} />
      </div>
      <div className="flex flex-col gap-2 sm:flex-row">
        <button type="submit" disabled={enviando} className={buttonClass({ block: true })}>
          {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
          {enviando ? "Salvando…" : "Salvar pagamento"}
        </button>
        <button type="button" onClick={() => setAberto(false)} className={buttonClass({ variant: "ghost", block: true })}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
