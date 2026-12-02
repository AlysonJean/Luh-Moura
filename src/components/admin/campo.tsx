import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";

/*
 * Campo de formulário da área da equipe. Mobile-first: 16px no celular (o iOS não dá zoom), 48px de altura,
 * rótulo sempre visível e erro ligado ao campo por aria-describedby.
 */
const CLASSE =
  "min-h-12 w-full rounded-xl border bg-card px-4 py-3 text-base outline-none transition-colors focus:border-primary sm:text-sm";

type Base = { nome: string; rotulo: string; erro?: string; dica?: ReactNode };

export function Campo({ nome, rotulo, erro, dica, id, ...props }: Base & InputHTMLAttributes<HTMLInputElement>) {
  const idCampo = id ?? nome;
  const descricao = erro ? `${idCampo}-erro` : dica ? `${idCampo}-dica` : undefined;
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{rotulo}</span>
      <input
        name={nome}
        id={idCampo}
        aria-invalid={erro ? true : undefined}
        aria-describedby={descricao}
        className={`${CLASSE} ${erro ? "border-red-600 dark:border-red-400" : "border-border"}`}
        {...props}
      />
      {erro ? (
        <span id={`${idCampo}-erro`} className="block text-sm text-red-700 dark:text-red-300">{erro}</span>
      ) : dica ? (
        <span id={`${idCampo}-dica`} className="block text-sm text-muted">{dica}</span>
      ) : null}
    </label>
  );
}

export function Escolha({
  nome,
  rotulo,
  erro,
  opcoes,
  id,
  ...props
}: Base & { opcoes: Record<string, string> } & SelectHTMLAttributes<HTMLSelectElement>) {
  const idCampo = id ?? nome;
  return (
    <label className="block space-y-1.5">
      <span className="text-sm font-medium">{rotulo}</span>
      <select
        name={nome}
        id={idCampo}
        aria-invalid={erro ? true : undefined}
        aria-describedby={erro ? `${idCampo}-erro` : undefined}
        className={`${CLASSE} ${erro ? "border-red-600 dark:border-red-400" : "border-border"}`}
        {...props}
      >
        {Object.entries(opcoes).map(([valor, texto]) => (
          <option key={valor} value={valor}>
            {texto}
          </option>
        ))}
      </select>
      {erro && <span id={`${idCampo}-erro`} className="block text-sm text-red-700 dark:text-red-300">{erro}</span>}
    </label>
  );
}
