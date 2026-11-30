import type { NextConfig } from "next";
import { CLINIC, SITE_URL } from "./src/lib/clinic";

const isDev = process.env.NODE_ENV === "development";

// Avisos no build de produção da Vercel. Não bloqueiam o deploy, mas aparecem no log de cada publicação.
if (process.env.VERCEL_ENV === "production") {
  if (!CLINIC.crbm) {
    console.warn("Aviso: CLINIC.crbm está vazio. O art. 9º da Res. CFBM 330/2020 exige o número de inscrição no CRBM-3 em toda divulgação (src/lib/clinic.ts).");
  }
  if (SITE_URL !== "https://luhmouraestetica.com.br") {
    console.warn(`Aviso: SITE_URL é ${SITE_URL}. Canonical, sitemap, robots e JSON-LD vão sair com esse endereço (NEXT_PUBLIC_APP_URL).`);
  }
}

const contentSecurityPolicy = [
  "default-src 'self'",
  // 'unsafe-inline' também em produção: o Next.js (App Router) põe <script> inline em toda página, com os dados
  // da página e o script do tema (next-themes). Sem ele o navegador bloqueava esses scripts e a página não ficava
  // interativa (menu, botão de tema). Para fechar mais, o caminho é CSP com nonce no proxy.ts.
  // jsDelivr: selo "Desenvolvido por X Soluções Digitais" no rodapé.
  `script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  // O navegador nunca carrega imagem direto do Cloudinary: a foto clínica passa pela rota
  // /api/medical-records/[id]/photo (mesma origem) e a prévia do anotador é uma data: URL.
  "img-src 'self' data:",
  "font-src 'self'",
  "connect-src 'self'",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  reactCompiler: true,
  experimental: {
    optimizePackageImports: ["lucide-react"],
    // Cache do Turbopack no `next build` desligado (vem ligado desde o Next 16.3). Há falha aberta
    // (vercel/next.js#100326): depois que a Vercel restaura o cache do deploy anterior, o CSS publicado pode sair
    // com a versão antiga. Sem o cache, cada build compila tudo de novo, como no Next 16.2.
    turbopackFileSystemCacheForBuild: false,
  },
  // Sem images.remotePatterns de propósito: nenhuma página usa imagem remota no next/image. Liberar o host inteiro
  // deixava qualquer conta do Cloudinary usar o otimizador do site (SSRF e gasto de cota, GHSA-cjq9-62q9-8jv4).
  // Se um dia precisar, volte o bloco com o pathname restrito à conta da clínica ("/<cloud_name>/image/upload/**").
  // O endereço antigo da Vercel abria o site inteiro, duplicado; agora leva ao domínio (308). As URLs únicas de cada
  // deploy (luh-moura-<hash>-....vercel.app) não batem com este host e continuam como prévia protegida.
  async redirects() {
    return [
      {
        source: "/:path*",
        has: [{ type: "host", value: "luh-moura.vercel.app" }],
        destination: "https://luhmouraestetica.com.br/:path*",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
};

export default nextConfig;
