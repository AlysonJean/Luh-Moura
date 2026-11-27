"use client";

import { useState } from "react";
import { Pause, Play } from "lucide-react";

type Props = { items: readonly string[] };

/**
 * Faixa contínua de destaques. Acessibilidade (WCAG 2.2.2): conteúdo que se move por mais de 5 s precisa poder ser
 * pausado; aqui há botão de pausa (44px), pausa sob o cursor e, com "reduzir movimento", uma composição parada e
 * centralizada, sem palavra cortada. Para leitores de tela, a lista vai em texto, e a faixa animada fica oculta.
 */
export function Marquee({ items }: Props) {
  const [paused, setPaused] = useState(false);

  return (
    <section aria-label="Destaques" className="relative overflow-hidden border-y border-border bg-card/60 py-5 backdrop-blur-sm">
      <ul className="sr-only">
        {items.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      {/* Máscara parada (na trilha ela andaria junto): o texto entra e sai esmaecendo, e some antes do botão de pausa */}
      <div
        aria-hidden="true"
        className="[mask-image:linear-gradient(90deg,transparent,#000_2.5rem,#000_calc(100%_-_7rem),transparent_calc(100%_-_3.5rem))] motion-reduce:[mask-image:none]"
      >
        <div
          className={`flex w-max animate-[marquee_42s_linear_infinite] gap-10 pr-10 hover:[animation-play-state:paused] motion-reduce:w-full motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-x-8 motion-reduce:gap-y-2 motion-reduce:px-5 ${paused ? "[animation-play-state:paused]" : ""}`}
        >
          {[...items, ...items].map((d, i) => (
            <span
              key={`${d}-${i}`}
              className={`flex items-center gap-10 whitespace-nowrap font-serif text-2xl font-light italic text-foreground sm:text-3xl motion-reduce:gap-8 motion-reduce:text-xl sm:motion-reduce:text-2xl ${i >= items.length ? "motion-reduce:hidden" : ""}`}
            >
              {d}
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
          ))}
        </div>
      </div>
      <button
        type="button"
        onClick={() => setPaused((p) => !p)}
        aria-pressed={paused}
        aria-label="Pausar a faixa de destaques"
        className="absolute right-2 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-muted transition-colors hover:text-foreground motion-reduce:hidden"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </section>
  );
}
