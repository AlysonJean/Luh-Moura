import { twMerge } from "tailwind-merge";

/*
 * Estilos de botão da identidade v1.0: pílula, Jost em caixa-alta espaçada.
 * Mobile-first: altura mínima de 48px (alvo de toque) e, no celular, largura total com `block`.
 * Primário: Rosé Profundo sólido no tema claro, gradiente metálico com rótulo Noir no escuro (manual, p. 11).
 * Foco: anel por box-shadow e outline-hidden, que continua visível no Alto Contraste do Windows (o box-shadow some lá).
 * A borda transparente desenha o contorno do botão nesse modo; bg-origin-border evita emenda no gradiente metálico.
 */
const base =
  "inline-flex min-h-12 items-center justify-center gap-3 rounded-full border border-transparent bg-origin-border px-7 text-xs font-medium uppercase tracking-[0.2em] text-center transition-all duration-300 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

const variants = {
  primary: "bg-primary text-primary-foreground shadow-lg shadow-primary/20 hover:bg-primary-ink dark:bg-metal dark:hover:brightness-105",
  outline: "border border-primary bg-transparent text-primary-ink hover:bg-secondary",
  ghost: "bg-transparent px-2 text-primary-ink hover:underline underline-offset-8 decoration-1",
} as const;

const sizes = {
  sm: "min-h-11 px-5 text-[12px] tracking-[0.18em] whitespace-nowrap",
  md: "",
  lg: "min-h-14 sm:px-10 text-[13px]",
} as const;

type ButtonStyle = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  /** Largura total no celular, largura do conteúdo a partir de `sm`. */
  block?: boolean;
  className?: string;
};

export function buttonClass({ variant = "primary", size = "md", block = false, className = "" }: ButtonStyle = {}) {
  // twMerge resolve conflitos (ex.: className "hidden sm:inline-flex" vence o "inline-flex" da base)
  return twMerge(base, variants[variant], sizes[size], block ? "w-full sm:w-auto" : "", className);
}
