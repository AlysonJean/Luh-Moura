import type { Metadata, Viewport } from "next";
import { Jost, Cormorant_Garamond } from "next/font/google";
import "@/app/globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { Medicao } from "@/components/medicao";
import { SITE_URL } from "@/lib/clinic";
import { OG_IMAGE } from "@/lib/seo";

// Identidade v1.0: Jost (textos, botões, rótulos) + Cormorant Garamond (títulos e frases)
const jost = Jost({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500"],
  variable: "--font-jost",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Luh Moura | Estética Avançada",
  description: "Estética avançada com protocolos personalizados, tecnologia e acolhimento.",
  applicationName: "Luh Moura",
  appleWebApp: { title: "Luh Moura", statusBarStyle: "default" },
  formatDetection: { telephone: false },
  openGraph: {
    title: "Luh Moura | Estética Avançada",
    description: "Estética avançada com protocolos personalizados, tecnologia e acolhimento.",
    siteName: "Luh Moura Estética Avançada",
    locale: "pt_BR",
    type: "website",
    images: [OG_IMAGE],
  },
};

// Mobile-first: largura do aparelho e cor da barra do navegador no tom de cada tema
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FBF6F4" },
    { media: "(prefers-color-scheme: dark)", color: "#1E1719" },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <body className={`${jost.variable} ${cormorant.variable} font-sans`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <Medicao />

      </body>
    </html>
  );
}
