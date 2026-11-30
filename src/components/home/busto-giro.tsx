"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";

/*
 * Escultura de porcelana que gira de verdade, com qualidade de foto: o busto (rosto, em /hero) e o torso
 * (corpo, em /hero/corpo). São esculturas (ilustração criada com IA), não pessoa real, paciente ou resultado
 * (Res. CFBM 330/2020, art. 11; nota no rodapé).
 *
 * 36 quadros por tema, extraídos de um giro de câmera de 50° (Veo), de frente (0) a 3/4 virada para a esquerda (35).
 * - O pôster (quadro 35) aparece na hora; os quadros carregam depois, do mais espaçado ao mais fino.
 * - Desktop: o rosto vira seguindo o cursor. Celular: segue a rolagem e o arrastar do dedo.
 *   Parado, gira devagar sozinho. Dois quadros vizinhos se mesclam, então o giro não dá saltos.
 * - Só redesenha quando algo muda (no giro automático, até 30 vezes por segundo); pausa fora da tela e com a aba oculta.
 * - No celular, metade dos quadros e resolução até 1,5x; as peças da página dividem uma fila de carga de 4 quadros.
 * - "Reduzir movimento": fica o pôster, sem carregar os quadros.
 * - O quadro tem as bordas esfumadas e um halo de estúdio por trás, para o fundo do vídeo se fundir com a página.
 * - espelhar: mostra a peça no espelho, virando para a direita (o busto, à esquerda do texto, olha para o centro).
 *   O cursor e o arrastar seguem o lado espelhado.
 */

type Tema = "claro" | "escuro";
const N = 36;
const FIM = N - 1;
const quadro = (pasta: string, tema: Tema, i: number) => `${pasta}/${tema}/${String(i).padStart(2, "0")}.webp`;

// Fila de carga compartilhada pelas peças da página: no máximo 4 quadros baixando ao mesmo tempo, no total.
const MAX_CARGAS = 4;
let cargasAtivas = 0;
const esperando: (() => void)[] = [];
function vaga(): Promise<void> {
  if (cargasAtivas < MAX_CARGAS) {
    cargasAtivas++;
    return Promise.resolve();
  }
  return new Promise((r) => esperando.push(r));
}
function liberar() {
  const proximo = esperando.shift();
  if (proximo) proximo();
  else cargasAtivas--;
}

// Do mais espaçado ao mais fino: 35, 0, depois metades, quartos... (o giro funciona cedo e vai ficando contínuo)
function ordemDeCarga(n: number): number[] {
  const out = [n - 1, 0];
  const visto = new Set(out);
  for (let passo = Math.pow(2, Math.ceil(Math.log2(n))); passo >= 1; passo /= 2) {
    for (let i = 0; i < n; i += passo) {
      if (!visto.has(i)) {
        visto.add(i);
        out.push(i);
      }
    }
  }
  return out;
}

type Props = {
  className?: string;
  /** Pasta dos quadros em public/: "/hero" (busto) ou "/hero/corpo" (torso). */
  pasta?: string;
  /** Pôster com prioridade de carga: só para a peça que aparece no topo da página. */
  prioridade?: boolean;
  /** Mostra a peça no espelho: o 3/4 passa a olhar para a direita. */
  espelhar?: boolean;
};

export function BustoGiro({ className = "", pasta = "/hero", prioridade = true, espelhar = false }: Props) {
  const boxRef = useRef<HTMLDivElement>(null);
  const posterRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const box = boxRef.current;
    const poster = posterRef.current;
    if (!box) return;
    const src = (tema: Tema, i: number) => quadro(pasta, tema, i);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return; // fica o pôster

    // Celular (dedo): metade dos quadros (os pares, mais o pôster 35) e resolução até 1,5x. Menos bytes e menos
    // trabalho para o processador; a mistura entre dois quadros vizinhos esconde o passo maior.
    const celular = window.matchMedia("(pointer: coarse)").matches;
    const PASSO = celular ? 2 : 1;
    const usa = (i: number) => i % PASSO === 0 || i === FIM;

    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full touch-pan-y touch-pinch-zoom";
    box.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      canvas.remove();
      return;
    }

    // O tema vem do ancestral mais próximo com .dark: o topo pode ser escuro mesmo com o site no tema claro
    const temaAtual = (): Tema => (box.closest(".dark") ? "escuro" : "claro");
    let tema = temaAtual();
    const quadros: Record<Tema, (HTMLImageElement | null)[]> = { claro: Array(N).fill(null), escuro: Array(N).fill(null) };
    const carregando: Record<Tema, boolean> = { claro: false, escuro: false };
    let disposed = false;

    // Carrega um tema inteiro, em paralelo limitado, do mais espaçado ao mais fino
    const carregar = (t: Tema) => {
      if (carregando[t]) return;
      carregando[t] = true;
      const fila = ordemDeCarga(N).filter(usa);
      const proximo = async () => {
        const i = fila.shift();
        if (i === undefined || disposed) return;
        await vaga();
        if (disposed) return liberar();
        const img = new window.Image();
        img.decoding = "async";
        img.src = src(t, i);
        img
          .decode()
          .then(() => {
            if (disposed) return;
            quadros[t][i] = img;
            sujo = true;
            pedir();
          })
          .catch(() => {})
          .finally(() => {
            liberar();
            proximo();
          });
      };
      for (let k = 0; k < 2; k++) proximo();
    };

    // Medidas em cache
    const area = { left: 0, top: 0, width: 1, height: 1 };
    let dpr = 1;
    const medir = () => {
      const r = box.getBoundingClientRect();
      area.left = r.left + window.scrollX;
      area.top = r.top + window.scrollY;
      area.width = Math.max(r.width, 1);
      area.height = Math.max(r.height, 1);
      dpr = Math.min(window.devicePixelRatio || 1, celular ? 1.5 : 2);
      const w = Math.round(area.width * dpr), h = Math.round(area.height * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        sujo = true;
      }
    };

    // Estado do giro: p = 1 é 3/4 olhando para o texto (o pôster), p = 0 é de frente
    let p = 1;
    let alvo = 1;
    let ultimoDesenho = -1;
    let sujo = true;
    let pronto = false;
    let toqueAtivo = false;
    let arrasteX = 0;
    let arrasteP = 1;
    let ultimoMovimento = -1e9;
    const temCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    // Quadro mais próximo já carregado (enquanto os outros chegam)
    const maisProximo = (i: number): HTMLImageElement | null => {
      const lista = quadros[tema];
      for (let d = 0; d < N; d++) {
        if (lista[i - d]) return lista[i - d];
        if (lista[i + d]) return lista[i + d];
      }
      return null;
    };

    const desenhar = () => {
      // Mistura os dois quadros carregados mais próximos (no celular, de 2 em 2; o último trecho vai de 34 a 35)
      const f = p * FIM;
      const i0 = Math.min(Math.floor(f / PASSO) * PASSO, FIM);
      const i1 = Math.min(i0 + PASSO, FIM);
      const a = i1 > i0 ? (f - i0) / (i1 - i0) : 0;
      const q0 = quadros[tema][i0] ?? maisProximo(i0);
      if (!q0) return;
      const q1 = quadros[tema][i1];
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.imageSmoothingQuality = "high";
      ctx.globalAlpha = 1;
      ctx.drawImage(q0, 0, 0, canvas.width, canvas.height);
      if (q1 && q1 !== q0 && a > 0.01) {
        ctx.globalAlpha = a;
        ctx.drawImage(q1, 0, 0, canvas.width, canvas.height);
        ctx.globalAlpha = 1;
      }
      ultimoDesenho = p;
      sujo = false;
      if (!pronto) {
        pronto = true;
        poster?.setAttribute("data-ready", "true");
      }
    };

    let raf = 0;
    let rodando = false;
    let visivel = document.visibilityState === "visible";
    let naTela = true;
    let ultimo = 0;
    let t = 0;
    let ultimoQuadroMs = 0;

    const loop = (agora: number) => {
      const dt = Math.min((agora - ultimo) / 1000, 0.1);
      ultimo = agora;
      t += dt;

      // Parado (sem cursor por 3,5 s, sem dedo): gira devagar sozinho, entre 3/4 e quase de frente
      const ocioso = t - ultimoMovimento > 3.5 && !toqueAtivo;
      if (!temCursor && !toqueAtivo) {
        const rol = Math.min(Math.max((window.scrollY - area.top + area.height * 0.4) / (area.height * 1.2), 0), 1);
        const balanco = 0.5 + 0.5 * Math.cos((t * Math.PI * 2) / 11);
        alvo = Math.min(1, Math.max(0, 0.62 + 0.38 * balanco - rol * 0.55));
      } else if (ocioso) {
        const balanco = 0.5 + 0.5 * Math.cos((t * Math.PI * 2) / 11);
        alvo = 0.6 + 0.4 * balanco;
      }

      p += (alvo - p) * (1 - Math.exp(-dt * 5));
      // Com o cursor ou o dedo, desenha a cada quadro da tela; no giro automático, até 30 por segundo
      const interagindo = toqueAtivo || t - ultimoMovimento < 0.5;
      if (sujo || (Math.abs(p - ultimoDesenho) > 0.0008 && (interagindo || agora - ultimoQuadroMs >= 33))) {
        desenhar();
        ultimoQuadroMs = agora;
      }
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      const deve = visivel && naTela;
      if (deve && !rodando) {
        rodando = true;
        ultimo = performance.now();
        raf = requestAnimationFrame(loop);
      } else if (!deve && rodando) {
        rodando = false;
        cancelAnimationFrame(raf);
      }
    };
    const pedir = () => {
      if (!rodando && naTela && visivel) sync();
    };

    // Desktop: a peça vira para o cursor, em qualquer ponto da página: do lado para onde ela olha, 3/4; do lado oposto, de frente
    const sinal = espelhar ? -1 : 1;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "mouse") {
        const x = e.clientX / window.innerWidth;
        alvo = Math.min(1, Math.max(0, espelhar ? x : 1 - x));
        ultimoMovimento = t;
      } else if (toqueAtivo) {
        // Celular: arrastar na horizontal gira a peça
        alvo = Math.min(1, Math.max(0, arrasteP - (sinal * (e.pageX - arrasteX)) / (area.width * 1.2)));
        ultimoMovimento = t;
      }
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      toqueAtivo = true;
      arrasteX = e.pageX;
      arrasteP = p;
    };
    const onUp = () => {
      toqueAtivo = false;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });

    const ro = new ResizeObserver(() => {
      medir();
      sujo = true;
    });
    ro.observe(box);
    window.addEventListener("resize", medir, { passive: true });

    const io = new IntersectionObserver(([entry]) => {
      naTela = entry.isIntersecting;
      if (naTela) medir();
      sync();
    });
    io.observe(box);

    const onVis = () => {
      visivel = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVis);

    // Troca de tema: usa os quadros do outro tema (carrega na primeira vez); até chegarem, volta o pôster
    const temaObs = new MutationObserver(() => {
      const novo = temaAtual();
      if (novo === tema) return;
      tema = novo;
      if (!quadros[tema].some(Boolean)) {
        pronto = false;
        poster?.removeAttribute("data-ready");
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
      carregar(tema);
      sujo = true;
    });
    temaObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    medir();
    // Começa a carregar depois que a página ficou interativa (o pôster já está na tela)
    const idle: Window["requestIdleCallback"] | undefined = window.requestIdleCallback;
    let idleId = 0, timeoutId = 0;
    const iniciar = () => {
      carregar(tema);
      sync();
    };
    if (idle) idleId = idle.call(window, iniciar, { timeout: 1500 });
    else timeoutId = window.setTimeout(iniciar, 300);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      if (idleId) window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
      io.disconnect();
      ro.disconnect();
      temaObs.disconnect();
      window.removeEventListener("resize", medir);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      canvas.remove();
      poster?.removeAttribute("data-ready");
    };
  }, [pasta, espelhar]);

  return (
    <div className={`relative ${className}`} aria-hidden="true">
      {/* Halo do tema escuro: o fundo do vídeo continua além do quadro e some na página (no claro, a faixa bege do topo faz isso) */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-[0.97] h-[118%] max-w-full -translate-x-1/2 -translate-y-1/2 dark:[background:radial-gradient(closest-side,#221918_62%,rgba(34,25,24,0)_100%)]" />
      {/* Quadro 3:5 centralizado, com as bordas esfumadas */}
      <div
        ref={boxRef}
        className={`absolute inset-y-0 left-1/2 aspect-[3/5] h-full -translate-x-1/2 ${espelhar ? "-scale-x-100" : ""} [mask-image:linear-gradient(to_right,transparent,#000_11%,#000_89%,transparent),linear-gradient(to_bottom,transparent,#000_7%,#000_93%,transparent)] [mask-composite:intersect] [-webkit-mask-composite:source-in]`}
      >
        <div ref={posterRef} className="absolute inset-0 transition-opacity duration-500 data-[ready=true]:opacity-0">
          <Image src={quadro(pasta, "claro", FIM)} alt="" fill priority={prioridade} unoptimized sizes="(min-width: 1024px) 400px, 60vw" className="object-cover dark:hidden" />
          <Image src={quadro(pasta, "escuro", FIM)} alt="" fill unoptimized sizes="(min-width: 1024px) 400px, 60vw" className="hidden object-cover dark:block" />
        </div>
      </div>
    </div>
  );
}
