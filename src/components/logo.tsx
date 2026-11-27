import Image from "next/image";
import { twMerge } from "tailwind-merge";

/*
 * Logos oficiais do kit (02_Logotipo), em SVG: Metálico-Claro no tema claro, Metálico-Escuro no escuro.
 * Dimensione pela ALTURA (a largura segue a proporção). Mínimos do manual: horizontal 180px de largura
 * (altura ≥ 50px), principal vertical 150px de largura (altura ≥ 115px), monograma 32px.
 * Nunca aplique sombra, rotação, transparência ou outra cor na logo.
 */
const VARIANTS = {
  horizontal: { claro: "/brand/logo-horizontal-claro.svg", escuro: "/brand/logo-horizontal-escuro.svg", aspect: "aspect-[1823/508]" },
  vertical: { claro: "/brand/logo-vertical-claro.svg", escuro: "/brand/logo-vertical-escuro.svg", aspect: "aspect-[1103/842]" },
  monograma: { claro: "/brand/monograma-claro.svg", escuro: "/brand/monograma-escuro.svg", aspect: "aspect-[797/520]" },
} as const;

type LogoProps = {
  /** Classes de altura (ex.: "h-[50px]"). */
  className?: string;
  variant?: keyof typeof VARIANTS;
  /** Carregamento prioritário (logo acima da dobra). */
  priority?: boolean;
  /** Fundo sempre escuro (foto, seção escura) independentemente do tema. */
  onDark?: boolean;
};

export function Logo({ className = "h-[50px]", variant = "horizontal", priority = false, onDark = false }: LogoProps) {
  const v = VARIANTS[variant];
  const common = { fill: true, unoptimized: true, priority, sizes: "320px" } as const;

  return (
    <span className={twMerge("relative inline-block shrink-0", v.aspect, className)}>
      {onDark ? (
        <Image {...common} src={v.escuro} alt="Luh Moura Estética Avançada" className="object-contain" />
      ) : (
        <>
          <Image {...common} src={v.claro} alt="Luh Moura Estética Avançada" className="object-contain dark:hidden" />
          <Image {...common} src={v.escuro} alt="" aria-hidden className="hidden object-contain dark:block" />
        </>
      )}
    </span>
  );
}

/** O monograma LM. Dimensione pela altura (ex.: "h-9"); mínimo de 32px. */
export function LogoMark({ className = "h-10", priority = false, onDark = false }: Omit<LogoProps, "variant">) {
  return <Logo variant="monograma" className={className} priority={priority} onDark={onDark} />;
}
