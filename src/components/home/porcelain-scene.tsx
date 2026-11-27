"use client";

import { useEffect, useRef } from "react";

/*
 * "Porcelana Viva": escultura 3D original da home (seixo de porcelana perolada, fita de metal rosé e duas pérolas).
 * Desenhada por um shader próprio (raymarching em WebGL 1), sem bibliotecas: poucos KB e nenhuma origem externa na CSP.
 *
 * Desempenho e acessibilidade (mobile-first):
 * - o canvas é decorativo (aria-hidden); todo o conteúdo da página continua em HTML;
 * - contexto e shader nascem em tempo ocioso (com KHR_parallel_shader_compile, a compilação sai da thread principal);
 * - só desenha com a cena na tela e a aba visível; GPU em modo de economia e sem depth/stencil;
 * - resolução adaptativa pela mediana do tempo de quadro (0,75 a 1,5 do pixel CSS), que reconhece aparelhos limitados a 30 Hz;
 * - prefers-reduced-motion: um quadro estático, redesenhado só quando o tamanho ou o tema mudam;
 * - sem WebGL, com renderização por software ou se o contexto da GPU for perdido, aparece o fallback em CSS;
 * - touch-action pan-y + pinch-zoom: a rolagem vertical e o zoom com pinça continuam funcionando sobre a escultura.
 */

const VERT = "attribute vec2 p; void main(){ gl_Position = vec4(p, 0.0, 1.0); }";

const FRAG = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform float uPress;
uniform float uDark;
uniform float uScroll;

mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

// Órbita elíptica: passa à frente e atrás do seixo, sem atravessá-lo, e não sai do quadro
vec3 pearlPos(float k){
  float t = uTime * (0.22 + 0.07 * k) + k * 2.4;
  return vec3(cos(t) * (1.45 + 0.12 * k), sin(t * 1.4) * 0.55 + (k - 0.5) * 0.6, sin(t) * (1.32 + 0.08 * k));
}

// Seixo achatado e assimétrico (não lê como ovo)
float drop(vec3 p){
  p.xz *= rot(0.5 + uTime * 0.05);
  p.xy *= rot(-0.32);
  p.yz *= rot(0.38);
  vec3 q = p / vec3(1.28 - 0.12 * p.y, 0.6, 1.08);
  float t = uTime * 0.4;
  float d = (length(q) - 1.0) * 0.58;
  d += 0.028 * sin(p.x * 2.6 + t) * sin(p.y * 2.2 - t * 0.7) * sin(p.z * 2.4 + t * 0.5);
  d -= 0.06 * smoothstep(-0.2, 0.9, p.x) * smoothstep(0.6, -0.2, p.y);
  vec3 pd = normalize(vec3(uPointer * 0.85, 1.0));
  vec3 r = p - pd;
  d += 0.095 * uPress * exp(-dot(r, r) * 5.5);
  return d;
}

// Fita torcida que afina até uma ponta fina. SDF exata da caixa (por dentro também), para a ponta não sumir de uma vez
// em corte reto; a retração só age no fim (m < 0,12). Devolve também m, usado para tirar a ponta do antisserrilhado.
vec2 ribbon(vec3 p){
  p.yz *= rot(1.05);
  p.xy *= rot(0.55);
  p.xz *= rot(uTime * 0.1 + uScroll * 1.4);
  float ang = atan(p.z, p.x);
  float m = 1.0 - smoothstep(1.6, 2.8, abs(ang));
  vec2 q = vec2(length(p.xz) - 1.48, p.y);
  q *= rot(ang + uTime * 0.3);
  vec2 b = vec2(0.006 * m + 0.0008, 0.072 * m * m + 0.0005);
  vec2 d = abs(q) - b;
  float box = length(max(d, 0.0)) + min(max(d.x, d.y), 0.0);
  return vec2((box - 0.0045 * m * m - 0.0004) * 0.6 + (1.0 - smoothstep(0.0, 0.12, m)) * 0.012, m);
}

vec3 map(vec3 p){
  float a = drop(p);
  float c = min(length(p - pearlPos(0.0)) - 0.085, length(p - pearlPos(1.0)) - 0.06);
  vec2 b = ribbon(p);
  vec3 r = vec3(a, 1.0, 1.0);
  if (c < r.x) r = vec3(c, 3.0, 1.0);
  if (b.x < r.x) r = vec3(b.x, 2.0, b.y);
  return r;
}

vec3 normalAt(vec3 p){
  vec2 e = vec2(0.0012, 0.0);
  return normalize(vec3(
    map(p + e.xyy).x - map(p - e.xyy).x,
    map(p + e.yxy).x - map(p - e.yxy).x,
    map(p + e.yyx).x - map(p - e.yyx).x));
}

float softbox(vec3 r){
  vec2 s = r.xy / max(r.z + 1.25, 0.2);
  float w = smoothstep(0.16, 0.05, abs(s.x + 0.52)) * smoothstep(0.55, 0.3, abs(s.y - 0.38));
  float w2 = smoothstep(0.08, 0.02, abs(s.x - 0.42)) * smoothstep(0.4, 0.2, abs(s.y - 0.2)) * 0.5;
  return w + w2;
}

void main(){
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / min(uRes.x, uRes.y);
  vec3 ro = vec3(0.0, 0.0, 5.6);
  vec3 rd = normalize(vec3(uv, -1.5));
  mat2 ry = rot(uPointer.x * 0.24 + sin(uTime * 0.12) * 0.07);
  mat2 rx = rot(-uPointer.y * 0.15 + 0.06);
  ro.xz *= ry; rd.xz *= ry;
  ro.yz *= rx; rd.yz *= rx;

  float t = 0.0, minD = 1e3;
  vec3 h = vec3(1.0, 0.0, 1.0);
  bool hit = false;
  for (int i = 0; i < 72; i++) {
    vec3 p = ro + rd * t;
    h = map(p);
    // Perto das pontas da fita (h.z → 0) a borda não entra no antisserrilhado: sem rastro translúcido depois da ponta
    minD = min(minD, (h.x + (1.0 - h.z) * 0.03) / max(t * 0.25, 1.0));
    if (h.x < 0.0007) { hit = true; break; }
    t += h.x;
    if (t > 10.0) break;
  }

  vec3 col = vec3(0.0);
  float alpha = 0.0;
  float pix = 1.4 / min(uRes.x, uRes.y);

  if (hit) {
    vec3 p = ro + rd * t;
    vec3 n = normalAt(p);
    vec3 v = -rd;
    vec3 L = normalize(vec3(-0.55 + uPointer.x * 0.35, 0.8 + uPointer.y * 0.25, 0.65));
    vec3 hv = normalize(L + v);
    float ndl = dot(n, L);
    float wrap = clamp((ndl + 0.55) / 1.55, 0.0, 1.0);
    float fres = pow(1.0 - max(dot(n, v), 0.0), 2.6);
    vec3 r = reflect(rd, n);

    if (h.y < 1.5) {
      vec3 glaze = mix(vec3(0.965, 0.93, 0.915), vec3(0.88, 0.81, 0.80), uDark);
      vec3 core  = mix(vec3(0.92, 0.76, 0.75), vec3(0.58, 0.34, 0.38), uDark);
      col = mix(core, glaze, smoothstep(0.05, 0.95, wrap));
      col *= 0.7 + 0.3 * wrap;
      vec3 irid = 0.5 + 0.5 * cos(6.2831 * (fres * 0.9 + vec3(0.0, 0.33, 0.67)) + uTime * 0.12);
      col += irid * fres * 0.10;
      col += mix(vec3(0.90, 0.64, 0.66), vec3(0.95, 0.68, 0.70), uDark) * fres * 0.42;
      col += vec3(1.0, 0.97, 0.95) * pow(max(dot(n, hv), 0.0), 36.0) * 0.25;
      col += vec3(1.0, 0.98, 0.96) * softbox(r) * (0.14 + 0.28 * fres);
    } else if (h.y < 2.5) {
      float g = 0.5 + 0.5 * r.y;
      vec3 env = mix(vec3(0.78, 0.52, 0.54), vec3(1.0, 0.94, 0.89), smoothstep(0.05, 0.85, g));
      env = mix(env, vec3(1.0, 0.97, 0.94), softbox(r) * 0.9);
      col = env * (0.75 + 0.25 * wrap) + vec3(1.0) * pow(max(dot(n, hv), 0.0), 160.0) * 0.9;
      col = mix(col, col * vec3(0.86, 0.70, 0.72), uDark * 0.25);
    } else {
      col = mix(vec3(0.99, 0.95, 0.94), vec3(0.92, 0.80, 0.80), 1.0 - wrap);
      col += vec3(1.0) * pow(max(dot(n, hv), 0.0), 60.0) * 0.6 + fres * vec3(0.9, 0.7, 0.72) * 0.3;
    }
    alpha = 1.0;
  } else {
    // Antisserrilhado da silhueta: rampa de 1 a 1,6px por fora do contorno
    alpha = 1.0 - smoothstep(0.0, pix * 3.0, minD);
    col = mix(vec3(0.95, 0.87, 0.86), vec3(0.45, 0.28, 0.31), uDark);
  }

  float glow = exp(-dot(uv, uv) * 3.2) * mix(0.10, 0.08, uDark) * smoothstep(0.52, 0.18, length(uv));
  vec3 glowCol = mix(vec3(0.93, 0.76, 0.76), vec3(0.45, 0.22, 0.27), uDark);
  float sh = exp(-(uv.x * uv.x * 6.5 + (uv.y + 0.43) * (uv.y + 0.43) * 90.0)) * mix(0.13, 0.30, uDark);
  vec3 shCol = mix(vec3(0.70, 0.48, 0.50), vec3(0.0), uDark);
  // O brilho e a sombra somem antes da borda do canvas: nenhum retângulo aparece sobre o fundo da página
  float edgePx = min(min(gl_FragCoord.x, uRes.x - gl_FragCoord.x), min(gl_FragCoord.y, uRes.y - gl_FragCoord.y));
  float edge = smoothstep(0.0, 0.22, edgePx / min(uRes.x, uRes.y));
  vec3 bgC = (glowCol * glow + shCol * sh) / max(glow + sh, 0.0001);
  float bgA = (glow + sh) * edge;
  float a2 = alpha + bgA * (1.0 - alpha);
  vec3 c2 = (col * alpha + bgC * bgA * (1.0 - alpha)) / max(a2, 0.0001);
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
  c2 = clamp(c2 + n / 255.0, 0.0, 1.0);
  a2 = clamp(a2 + n / 255.0, 0.0, 1.0);
  gl_FragColor = vec4(c2 * a2, a2);
}`;

/** Instante do quadro estático ("reduzir movimento"): pontas da fita atrás do seixo e as duas pérolas à vista. */
const STATIC_T = 4.5;

type Props = { className?: string };
type Uniforms = Record<"res" | "time" | "pointer" | "press" | "dark" | "scroll", WebGLUniformLocation | null>;

export function PorcelainScene({ className = "" }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const fallbackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    // Pérola em CSS: some quando o primeiro quadro WebGL é desenhado e volta se o contexto for perdido
    const showFallback = (on: boolean) => {
      if (on) fallbackRef.current?.removeAttribute("data-ready");
      else fallbackRef.current?.setAttribute("data-ready", "true");
    };

    // O canvas nasce e morre com o efeito (no Strict Mode do dev, cada montagem tem o seu). Fica invisível até o
    // primeiro quadro e enquanto o contexto estiver perdido: o Chrome pinta o canvas perdido de branco, por cima da pérola.
    const canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full touch-pan-y touch-pinch-zoom";
    canvas.style.visibility = "hidden";
    wrap.appendChild(canvas);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Em telas 1x, desenha a 1,25x (o navegador reduz e suaviza as bordas); nas densas, até 1,5x
    const maxScale = Math.min(Math.max(window.devicePixelRatio || 1, 1.25), 1.5);
    const minScale = Math.min(0.75, maxScale);
    let scale = Math.min(maxScale, 1.25);
    let ceiling = maxScale;

    // Estado animado (alvo + valor suavizado)
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const press = { v: 0, t: 0 };
    const isDark = () => (document.documentElement.classList.contains("dark") ? 1 : 0);
    const dark = { v: isDark(), t: isDark() };
    let scroll = 0;

    // Posição e tamanho da cena no documento, medidos só quando mudam (nada de getBoundingClientRect por quadro)
    const box = { left: 0, top: 0, width: 1, height: 1 };
    const measure = () => {
      const r = wrap.getBoundingClientRect();
      box.left = r.left + window.scrollX;
      box.top = r.top + window.scrollY;
      box.width = Math.max(r.width, 1);
      box.height = Math.max(r.height, 1);
    };

    let gl: WebGLRenderingContext | null = null;
    let u: Uniforms | null = null;
    let ready = false;
    let lost = false;
    let disposed = false;
    let pollId = 0;
    let idleId = 0;
    let timeoutId = 0;

    // Compila sem travar a página: com KHR_parallel_shader_compile, espera o driver em segundo plano
    const build = (ctx: WebGLRenderingContext, done: () => void) => {
      const vs = ctx.createShader(ctx.VERTEX_SHADER);
      const fs = ctx.createShader(ctx.FRAGMENT_SHADER);
      const prog = ctx.createProgram();
      if (!vs || !fs || !prog) return;
      ctx.shaderSource(vs, VERT);
      ctx.compileShader(vs);
      ctx.shaderSource(fs, FRAG);
      ctx.compileShader(fs);
      ctx.attachShader(prog, vs);
      ctx.attachShader(prog, fs);
      ctx.linkProgram(prog);
      const parallel = ctx.getExtension("KHR_parallel_shader_compile");

      const finish = () => {
        if (disposed || ctx.isContextLost()) return;
        if (!ctx.getProgramParameter(prog, ctx.LINK_STATUS)) return; // fica a pérola em CSS
        ctx.useProgram(prog);
        const buf = ctx.createBuffer();
        ctx.bindBuffer(ctx.ARRAY_BUFFER, buf);
        ctx.bufferData(ctx.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), ctx.STATIC_DRAW);
        const loc = ctx.getAttribLocation(prog, "p");
        ctx.enableVertexAttribArray(loc);
        ctx.vertexAttribPointer(loc, 2, ctx.FLOAT, false, 0, 0);
        const g = (name: string) => ctx.getUniformLocation(prog, name);
        u = { res: g("uRes"), time: g("uTime"), pointer: g("uPointer"), press: g("uPress"), dark: g("uDark"), scroll: g("uScroll") };
        done();
      };
      const poll = () => {
        if (disposed || ctx.isContextLost()) return;
        if (parallel && !ctx.getProgramParameter(prog, parallel.COMPLETION_STATUS_KHR)) {
          pollId = requestAnimationFrame(poll);
          return;
        }
        finish();
      };
      poll();
    };

    const resize = (ctx: WebGLRenderingContext) => {
      const w = Math.max(1, Math.round(box.width * scale));
      const h = Math.max(1, Math.round(box.height * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        ctx.viewport(0, 0, w, h);
      }
    };

    const draw = (time: number) => {
      if (!gl || !u) return;
      resize(gl);
      gl.uniform2f(u.res, canvas.width, canvas.height);
      gl.uniform1f(u.time, time);
      gl.uniform2f(u.pointer, pointer.x, pointer.y);
      gl.uniform1f(u.press, press.v);
      gl.uniform1f(u.dark, dark.v);
      gl.uniform1f(u.scroll, scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    let raf = 0;
    let running = false;
    let visible = document.visibilityState === "visible";
    let onScreen = true;
    let last = 0;
    let elapsed = 0;

    // Resolução adaptativa, avaliada em janelas de 30 quadros (uma travada isolada não derruba a qualidade).
    // - "Lento" é o quadro acima de 1,5x a cadência alvo (60 Hz no começo). Com mais de 25% de quadros lentos, reduz a
    //   escala 20%; com mais de 75%, vai direto à mínima para descobrir logo se o limite é a GPU ou o aparelho.
    // - Só na escala mínima, se quase todos os quadros (o 25º percentil) continuarem lentos no mesmo ritmo, o limite é a
    //   cadência do aparelho (rAF a 30 Hz no modo de economia do iPhone, por exemplo): adota essa cadência como alvo e
    //   devolve a escala de antes. Se a cadência voltar para perto de 60 Hz, o alvo volta para 60 Hz.
    // - Cada redução baixa o teto. O teto volta a subir depois de N janelas boas seguidas; se a subida não se sustenta,
    //   N dobra (8, 16, 32, até 64), então a escala não fica subindo e descendo.
    let frameTarget = 1 / 60;
    let skip = 30; // ignora os quadros da hidratação
    let cooldown = 0;
    let good = 0;
    let needGood = 8;
    let raisedAt = 0; // teto da última subida, até a próxima redução mostrar se ela se sustentou
    let episode = 0; // escala antes da primeira redução de uma sequência de janelas lentas
    const win: number[] = [];

    const adapt = (dt: number) => {
      if (skip > 0) {
        skip--;
        return;
      }
      win.push(dt);
      if (win.length < 30) return;
      const sorted = [...win].sort((a, b) => a - b);
      win.length = 0;
      const med = sorted[15];
      const q1 = sorted[7];
      const slow = sorted.filter((d) => d > frameTarget * 1.5).length / sorted.length;

      // O aparelho saiu do modo de economia: a cadência voltou para perto de 60 Hz
      if (frameTarget > 1 / 60 && med < (1 / 60) * 1.15) frameTarget = 1 / 60;

      if (cooldown > 0) {
        cooldown--;
        return;
      }

      if (slow > 0.25) {
        good = 0;
        if (scale > minScale) {
          if (!episode) episode = scale;
          if (raisedAt && scale >= raisedAt * 0.99) needGood = Math.min(64, needGood * 2);
          raisedAt = 0;
          ceiling = Math.max(minScale, scale * 0.95);
          scale = slow > 0.75 ? minScale : Math.max(minScale, scale * 0.8);
          cooldown = slow > 0.75 ? 0 : 1;
        } else if (q1 > frameTarget * 1.5) {
          frameTarget = Math.min(Math.max(med, 1 / 60), 1 / 15);
          scale = ceiling = Math.max(minScale, episode || scale);
          episode = 0;
          cooldown = 1;
        }
        return;
      }

      episode = 0;
      if (med < frameTarget * 1.1) {
        if (scale < ceiling) {
          scale = Math.min(ceiling, scale * 1.06);
        } else if (ceiling < maxScale && ++good >= needGood) {
          ceiling = Math.min(maxScale, ceiling * 1.05);
          raisedAt = ceiling;
          good = 0;
        }
      } else {
        good = 0;
      }
    };

    const loop = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      elapsed += dt;

      const k = 1 - Math.pow(0.001, dt);
      pointer.x += (pointer.tx - pointer.x) * k;
      pointer.y += (pointer.ty - pointer.y) * k;
      press.v += (press.t - press.v) * (1 - Math.pow(0.0005, dt));
      dark.v += (dark.t - dark.v) * k;
      const scrollTarget = Math.min(Math.max((window.scrollY - box.top) / box.height, 0), 1);
      scroll += (scrollTarget - scroll) * k;

      draw(elapsed);
      adapt(dt);
      raf = requestAnimationFrame(loop);
    };

    const sync = () => {
      const should = !reduced && ready && !lost && visible && onScreen;
      if (should && !running) {
        running = true;
        last = performance.now();
        skip = Math.max(skip, 10);
        raf = requestAnimationFrame(loop);
      } else if (!should && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    };

    const onBuilt = () => {
      ready = true;
      measure();
      draw(reduced ? STATIC_T : elapsed);
      canvas.style.visibility = "";
      showFallback(false);
      sync();
    };

    // Perda de contexto (volta de outro app, pouca memória, GPU reiniciada): esconde o canvas, mostra a pérola
    // e recompila quando o navegador devolver o contexto
    const onLost = (e: Event) => {
      e.preventDefault(); // sem isso o navegador não restaura o contexto
      lost = true;
      ready = false;
      u = null;
      cancelAnimationFrame(pollId);
      sync();
      canvas.style.visibility = "hidden";
      showFallback(true);
    };
    const onRestored = () => {
      lost = false;
      if (gl) build(gl, onBuilt);
    };

    // Contexto e compilação em tempo ocioso: o primeiro getContext da página pode levar centenas de ms na thread principal
    const start = () => {
      idleId = 0;
      timeoutId = 0;
      if (disposed) return;
      gl = canvas.getContext("webgl", {
        alpha: true,
        premultipliedAlpha: true,
        antialias: false,
        depth: false,
        stencil: false,
        powerPreference: "low-power",
        failIfMajorPerformanceCaveat: true,
      });
      if (!gl) {
        canvas.remove(); // sem WebGL, ou só por software: fica a pérola em CSS
        return;
      }
      canvas.addEventListener("webglcontextlost", onLost);
      canvas.addEventListener("webglcontextrestored", onRestored);
      build(gl, onBuilt);
    };

    // Interação: cursor (desktop) e toque (celular). Só reage com a cena desenhando.
    const toLocal = (e: PointerEvent) => {
      const x = ((e.pageX - box.left) / box.width) * 2 - 1;
      const y = -(((e.pageY - box.top) / box.height) * 2 - 1);
      return { x: Math.max(-1, Math.min(1, x)), y: Math.max(-1, Math.min(1, y)) };
    };
    const onMove = (e: PointerEvent) => {
      if (!running) return;
      const { x, y } = toLocal(e);
      pointer.tx = x;
      pointer.ty = y;
      if (e.pointerType === "mouse") press.t = Math.hypot(x, y) < 0.55 ? 1 : 0;
    };
    const onDown = (e: PointerEvent) => {
      if (!running) return;
      onMove(e);
      press.t = 1;
    };
    const onUp = () => {
      press.t = 0;
    };
    const onLeave = () => {
      pointer.tx = 0;
      pointer.ty = 0;
      press.t = 0;
    };

    // Movimento reduzido: sem interação; o quadro estático acompanha o tamanho e o tema
    if (!reduced) {
      window.addEventListener("pointermove", onMove, { passive: true });
      canvas.addEventListener("pointerdown", onDown, { passive: true });
      window.addEventListener("pointerup", onUp, { passive: true });
      window.addEventListener("pointercancel", onUp, { passive: true });
      document.documentElement.addEventListener("pointerleave", onLeave, { passive: true });
    }

    const ro = new ResizeObserver(() => {
      measure();
      if (reduced && ready) draw(STATIC_T);
    });
    ro.observe(wrap);
    // A posição muda sem mudar o tamanho (fontes carregadas, janela redimensionada)
    window.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(() => {
      if (!disposed) measure();
    });

    const io = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) measure();
      sync();
    });
    io.observe(wrap);

    const onVisibility = () => {
      visible = document.visibilityState === "visible";
      sync();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const themeObs = new MutationObserver(() => {
      dark.t = isDark();
      if (reduced) {
        dark.v = dark.t;
        if (ready) draw(STATIC_T);
      }
    });
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // Começa em tempo ocioso, depois da hidratação (o Safari não tem requestIdleCallback)
    const idle: Window["requestIdleCallback"] | undefined = window.requestIdleCallback;
    if (idle) idleId = idle.call(window, start, { timeout: 1200 });
    else timeoutId = window.setTimeout(start, 200);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(pollId);
      if (idleId) window.cancelIdleCallback(idleId);
      if (timeoutId) window.clearTimeout(timeoutId);
      io.disconnect();
      ro.disconnect();
      themeObs.disconnect();
      window.removeEventListener("resize", measure);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("webglcontextlost", onLost);
      canvas.removeEventListener("webglcontextrestored", onRestored);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
      showFallback(true);
    };
  }, []);

  return (
    <div ref={wrapRef} className={`relative ${className}`} aria-hidden="true">
      {/* Fallback em CSS: uma pérola com halo rosé, enquanto o WebGL não desenha (ou se não houver WebGL) */}
      <div
        ref={fallbackRef}
        className="absolute inset-0 m-auto aspect-square w-[58%] max-w-full rounded-full opacity-100 transition-opacity duration-700 data-[ready=true]:opacity-0"
        style={{
          background: "radial-gradient(circle at 34% 30%, #ffffff 0%, #f6ebe8 30%, #e6c9c7 62%, #c99a9d 100%)",
          boxShadow: "0 40px 80px -30px rgba(145, 80, 90, 0.35)",
        }}
      />
    </div>
  );
}
