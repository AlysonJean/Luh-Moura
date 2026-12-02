"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/lib/ui";
import { DURACOES, LOCAIS } from "@/lib/gestao";
import { Campo, Escolha } from "@/components/admin/campo";
import type { EstadoForm } from "@/app/admin/pacientes/actions";

type Props = {
  acao: (prev: EstadoForm, fd: FormData) => Promise<EstadoForm>;
  pacientes: { id: string; name: string }[];
  inicial: Record<string, string>;
  rotuloBotao: string;
};

const SERVICOS = ["Avaliação", "Retorno", "Sessão de criolipólise", "Limpeza de pele", "Microagulhamento", "Harmonização facial"];

export function HorarioForm({ acao, pacientes, inicial, rotuloBotao }: Props) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const v = estado.valores ?? inicial;
  const e = estado.erros ?? {};
  const opcoesPacientes = Object.fromEntries([["", "Escolha a paciente"], ...pacientes.map((p) => [p.id, p.name])]);

  return (
    <form action={enviar} className="space-y-5" noValidate>
      {estado.erroGeral && (
        <p role="alert" className="rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {estado.erroGeral}
        </p>
      )}
      <Escolha nome="patientId" rotulo="Paciente" defaultValue={v.patientId ?? ""} erro={e.patientId} opcoes={opcoesPacientes} />
      <div className="grid grid-cols-2 gap-3">
        <Campo nome="dia" rotulo="Data" type="date" defaultValue={v.dia} erro={e.dia} />
        <Campo nome="hora" rotulo="Hora" type="time" step={900} defaultValue={v.hora ?? "09:00"} erro={e.hora} />
      </div>
      {estado.conflito && (
        <label className="flex min-h-12 items-center gap-3 rounded-xl border border-primary/40 bg-secondary/30 px-4">
          <input type="checkbox" name="forcar" value="1" className="h-5 w-5 accent-primary" />
          <span className="text-sm font-medium">Marcar mesmo assim</span>
        </label>
      )}
      <div className="grid grid-cols-2 gap-3">
        <Escolha nome="durationMin" rotulo="Duração" defaultValue={v.durationMin ?? "60"} erro={e.durationMin} opcoes={DURACOES} />
        <Escolha nome="location" rotulo="Local" defaultValue={v.location ?? "CLINIC"} erro={e.location} opcoes={LOCAIS} />
      </div>
      <Campo nome="service" rotulo="Serviço" defaultValue={v.service} erro={e.service} list="servicos" maxLength={80} autoComplete="off" />
      <datalist id="servicos">
        {SERVICOS.map((s) => (
          <option key={s} value={s} />
        ))}
      </datalist>
      <Campo
        nome="notes"
        rotulo="Observação (opcional)"
        defaultValue={v.notes}
        erro={e.notes}
        maxLength={300}
        autoComplete="off"
        dica="Só recado administrativo, como endereço ou portaria. Informação de saúde vai no prontuário."
      />
      <button type="submit" disabled={enviando} className={buttonClass({ block: true })}>
        {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
        {enviando ? "Salvando…" : rotuloBotao}
      </button>
    </form>
  );
}
