"use client";

import { useActionState, useState } from "react";
import { Loader2, PackageMinus, PackagePlus, X } from "lucide-react";
import { buttonClass } from "@/lib/ui";
import { MOTIVOS_BAIXA } from "@/lib/gestao";
import { Campo, Escolha } from "@/components/admin/campo";
import type { EstadoForm } from "@/app/admin/pacientes/actions";

type Acao = (prev: EstadoForm, fd: FormData) => Promise<EstadoForm>;

function Enviar({ enviando, rotulo }: { enviando: boolean; rotulo: string }) {
  return (
    <button type="submit" disabled={enviando} className={buttonClass({ block: true })}>
      {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
      {enviando ? "Salvando…" : rotulo}
    </button>
  );
}

function Aviso({ estado }: { estado: EstadoForm }) {
  return estado.erroGeral ? <p role="alert" className="text-sm font-medium text-red-700 dark:text-red-300">{estado.erroGeral}</p> : null;
}

export function ProdutoForm({ acao, inicial = {}, rotuloBotao }: { acao: Acao; inicial?: Record<string, string>; rotuloBotao: string }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const v = estado.valores ?? inicial;
  const e = estado.erros ?? {};
  return (
    <form action={enviar} className="space-y-5" noValidate>
      <Aviso estado={estado} />
      <Campo nome="name" rotulo="Produto" defaultValue={v.name} erro={e.name} maxLength={80} autoComplete="off" placeholder="Ácido hialurônico 1 ml" />
      <Campo nome="brand" rotulo="Marca (opcional)" defaultValue={v.brand} erro={e.brand} maxLength={60} autoComplete="off" />
      <div className="grid grid-cols-2 gap-3">
        <Campo nome="unit" rotulo="Unidade" defaultValue={v.unit ?? "un"} erro={e.unit} maxLength={12} autoComplete="off" dica="un, ml, frasco…" />
        <Campo nome="minThreshold" rotulo="Estoque mínimo" defaultValue={v.minThreshold ?? "2"} erro={e.minThreshold} type="number" inputMode="numeric" min={0} dica="Abaixo disso, alerta." />
      </div>
      <Enviar enviando={enviando} rotulo={rotuloBotao} />
    </form>
  );
}

/** Abre e fecha um painel; um salvamento novo (ok) fecha sozinho. */
function usePainel(estado: EstadoForm) {
  const [abertoEm, setAbertoEm] = useState<EstadoForm | undefined>(undefined);
  const aberto = abertoEm !== undefined && !(estado.ok && estado !== abertoEm);
  return { aberto, abrir: () => setAbertoEm(estado), fechar: () => setAbertoEm(undefined) };
}

function Cabecalho({ titulo, fechar }: { titulo: string; fechar: () => void }) {
  return (
    <div className="flex items-center justify-between">
      <p className="font-medium">{titulo}</p>
      <button type="button" onClick={fechar} aria-label="Fechar" className="flex h-11 w-11 items-center justify-center rounded-xl text-muted hover:text-foreground">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
}

export function EntradaLote({ acao }: { acao: Acao }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const { aberto, abrir, fechar } = usePainel(estado);
  const v = estado.valores ?? {};
  const e = estado.erros ?? {};
  if (!aberto) {
    return (
      <button type="button" onClick={abrir} className={buttonClass({ variant: "outline", block: true, className: "sm:w-full" })}>
        <PackagePlus className="h-4 w-4" /> Entrada de lote
      </button>
    );
  }
  return (
    <form action={enviar} className="space-y-4 rounded-2xl border border-border bg-card p-4" noValidate>
      <Cabecalho titulo="Entrada de lote" fechar={fechar} />
      <Aviso estado={estado} />
      <Campo nome="lotNumber" id="lote-numero" rotulo="Número do lote" defaultValue={v.lotNumber} erro={e.lotNumber} maxLength={40} autoComplete="off" />
      <div className="grid grid-cols-2 gap-3">
        <Campo nome="expiryDate" id="lote-validade" rotulo="Validade" type="date" defaultValue={v.expiryDate} erro={e.expiryDate} />
        <Campo nome="quantity" id="lote-qtd" rotulo="Quantidade" type="number" inputMode="numeric" min={1} defaultValue={v.quantity} erro={e.quantity} />
      </div>
      <Enviar enviando={enviando} rotulo="Registrar entrada" />
    </form>
  );
}

type Lote = { id: string; rotulo: string };

export function BaixaEstoque({ acao, lotes, loteSugerido, pacientes }: { acao: Acao; lotes: Lote[]; loteSugerido?: string; pacientes: { id: string; name: string }[] }) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const { aberto, abrir, fechar } = usePainel(estado);
  const v = estado.valores ?? {};
  const e = estado.erros ?? {};
  const [motivo, setMotivo] = useState(v.reason ?? "USO_PACIENTE");
  if (!aberto) {
    return (
      <button type="button" onClick={abrir} disabled={lotes.length === 0} className={buttonClass({ block: true, className: "sm:w-full" })}>
        <PackageMinus className="h-4 w-4" /> Dar baixa
      </button>
    );
  }
  return (
    <form action={enviar} className="space-y-4 rounded-2xl border border-border bg-card p-4" noValidate>
      <Cabecalho titulo="Baixa de estoque" fechar={fechar} />
      <Aviso estado={estado} />
      <Escolha nome="batchId" id="baixa-lote" rotulo="Lote (o que vence primeiro já vem escolhido)" defaultValue={v.batchId ?? loteSugerido ?? ""} erro={e.batchId} opcoes={Object.fromEntries(lotes.map((l) => [l.id, l.rotulo]))} />
      <div className="grid grid-cols-2 gap-3">
        <Campo nome="quantity" id="baixa-qtd" rotulo="Quantidade" type="number" inputMode="numeric" min={1} defaultValue={v.quantity ?? "1"} erro={e.quantity} />
        <Escolha nome="reason" id="baixa-motivo" rotulo="Motivo" value={motivo} onChange={(ev) => setMotivo(ev.target.value)} erro={e.reason} opcoes={MOTIVOS_BAIXA} />
      </div>
      {motivo === "USO_PACIENTE" && (
        <Escolha
          nome="patientId"
          id="baixa-paciente"
          rotulo="Paciente"
          defaultValue={v.patientId ?? ""}
          erro={e.patientId}
          opcoes={Object.fromEntries([["", "Escolha a paciente"], ...pacientes.map((p) => [p.id, p.name])])}
        />
      )}
      <Enviar enviando={enviando} rotulo="Registrar baixa" />
    </form>
  );
}
