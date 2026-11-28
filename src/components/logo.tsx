import Image from "next/image";
import { twMerge } from "tailwind-merge";

/*
 * Logos oficiais do kit (02_Logotipo), em SVG, copiados sem nenhuma alteração.
 * - Tema claro: Rosé Sólido (*-rose-solido.svg). O Metálico-Claro some sobre o branco e a Porcelana da tela
 *   (contraste de 1,4 a 1,6:1); o manual proíbe usar o logo "sobre fundo sem contraste" (p. 7), e o 00_LEIA-ME
 *   do kit lista o Rose-Solido para fundo claro. É a lógica do botão Agendar (p. 11): sólido no claro, metal no escuro.
 * - Tema escuro e onDark: Metálico-Escuro.
 * Dimensione pela ALTURA (a largura segue a proporção). Mínimos do manual (p. 6): horizontal com 180px de largura
 * (altura ≥ 51px), principal vertical com 150px (altura ≥ 115px), monograma 32px. Abaixo do mínimo do horizontal,
 * use o monograma. Área de proteção: deixe livre, por fora da caixa do SVG, pelo menos 0,16 × a altura no
 * horizontal e 0,13 × no vertical.
 * Nunca aplique sombra, rotação, transparência ou outra cor na logo.
 */
const VARIANTS = {
  horizontal: { claro: "/brand/logo-horizontal-rose-solido.svg", escuro: "/brand/logo-horizontal-escuro.svg", aspect: "aspect-[1823/508]", alt: "Luh Moura Estética Avançada" },
  vertical: { claro: "/brand/logo-vertical-rose-solido.svg", escuro: "/brand/logo-vertical-escuro.svg", aspect: "aspect-[1103/842]", alt: "Luh Moura Estética Avançada" },
  monograma: { claro: "/brand/monograma-rose-solido.svg", escuro: "/brand/monograma-escuro.svg", aspect: "aspect-[797/520]", alt: "Luh Moura" },
} as const;

type LogoProps = {
  /** Classes de altura (ex.: "h-14"). */
  className?: string;
  variant?: keyof typeof VARIANTS;
  /** Carregamento prioritário (logo acima da dobra). */
  priority?: boolean;
  /** Fundo sempre escuro (foto, seção escura) independentemente do tema. */
  onDark?: boolean;
};

export function Logo({ className = "h-14", variant = "horizontal", priority = false, onDark = false }: LogoProps) {
  const v = VARIANTS[variant];
  const common = { fill: true, unoptimized: true, priority, sizes: "320px" } as const;

  return (
    <span className={twMerge("relative inline-block shrink-0", v.aspect, className)}>
      {onDark ? (
        <Image {...common} src={v.escuro} alt={v.alt} className="object-contain" />
      ) : (
        <>
          <Image {...common} src={v.claro} alt={v.alt} className="object-contain dark:hidden" />
          <Image {...common} src={v.escuro} alt="" aria-hidden className="hidden object-contain dark:block" />
        </>
      )}
    </span>
  );
}

/** O monograma LM. Dimensione pela altura (ex.: "h-11"); mínimo de 32px. */
export function LogoMark({ className = "h-11", priority = false, onDark = false }: Omit<LogoProps, "variant">) {
  return <Logo variant="monograma" className={className} priority={priority} onDark={onDark} />;
}
