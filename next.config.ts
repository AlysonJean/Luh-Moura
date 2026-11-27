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
  "img-src 'self' data: https://res.cloudinary.com",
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
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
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
