"use client";

import { useActionState, useState } from "react";
import { Loader2 } from "lucide-react";
import { buttonClass } from "@/lib/ui";
import { idadeEm, lerData } from "@/lib/paciente";
import { Campo } from "@/components/admin/campo";
import type { EstadoForm } from "@/app/admin/pacientes/actions";

type Props = {
  acao: (prev: EstadoForm, fd: FormData) => Promise<EstadoForm>;
  inicial?: Record<string, string>;
  rotuloBotao: string;
};

/** Cadastro e edição de paciente. Só nome e WhatsApp são obrigatórios (minimização, LGPD art. 6º, III). */
export function PacienteForm({ acao, inicial = {}, rotuloBotao }: Props) {
  const [estado, enviar, enviando] = useActionState(acao, {});
  const v = estado.valores ?? inicial;
  const e = estado.erros ?? {};
  const [nascimento, setNascimento] = useState(v.birthDate ?? "");
  const data = lerData(nascimento);
  const menor = data !== null && idadeEm(data, new Date()) < 18;
  const mostrarResponsavel = menor || !!v.guardianName;

  return (
    <form action={enviar} className="space-y-5" noValidate>
      {estado.erroGeral && (
        <p role="alert" className="rounded-xl border border-red-600/40 bg-red-50 px-4 py-3 text-sm text-red-800 dark:bg-red-950/40 dark:text-red-200">
          {estado.erroGeral}
        </p>
      )}

      <Campo nome="name" rotulo="Nome completo" defaultValue={v.name} erro={e.name} required autoComplete="off" maxLength={120} />
      <Campo
        nome="whatsapp"
        rotulo="WhatsApp"
        defaultValue={v.whatsapp}
        erro={e.whatsapp}
        required
        type="tel"
        inputMode="tel"
        autoComplete="off"
        placeholder="(31) 98553-7919"
        dica="É por ele que a paciente recebe o link do portal."
      />

      <fieldset className="space-y-5 rounded-2xl border border-border p-4">
        <legend className="px-1 text-sm font-medium">Opcionais (só se a paciente informar)</legend>
        <Campo nome="email" rotulo="E-mail" defaultValue={v.email} erro={e.email} type="email" inputMode="email" autoComplete="off" />
        <Campo nome="cpf" rotulo="CPF" defaultValue={v.cpf} erro={e.cpf} inputMode="numeric" autoComplete="off" placeholder="000.000.000-00" dica="Necessário para recibo e nota fiscal." />
        <Campo
          nome="birthDate"
          rotulo="Data de nascimento"
          value={nascimento}
          onChange={(ev) => setNascimento(ev.target.value)}
          erro={e.birthDate}
          type="date"
          max={new Date().toISOString().slice(0, 10)}
        />
      </fieldset>

      {mostrarResponsavel && (
        <fieldset className="space-y-5 rounded-2xl border border-primary/40 bg-secondary/30 p-4">
          <legend className="px-1 text-sm font-medium">Responsável legal</legend>
          <p className="text-sm text-muted">
            Menor de 18 anos: o cadastro, os termos e as autorizações ficam em nome de pai, mãe ou responsável legal (LGPD, art. 14).
          </p>
          <Campo nome="guardianName" rotulo="Nome do responsável" defaultValue={v.guardianName} erro={e.guardianName} autoComplete="off" maxLength={120} />
          <Campo nome="guardianCpf" rotulo="CPF do responsável (opcional)" defaultValue={v.guardianCpf} erro={e.guardianCpf} inputMode="numeric" autoComplete="off" />
        </fieldset>
      )}

      <button type="submit" disabled={enviando} className={buttonClass({ block: true })}>
        {enviando && <Loader2 className="h-4 w-4 animate-spin" />}
        {enviando ? "Salvando…" : rotuloBotao}
      </button>
    </form>
  );
}
