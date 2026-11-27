import type { Metadata } from "next";
import { CLINIC } from "@/lib/clinic";

/** Imagem de prévia (WhatsApp, Instagram, Google). Caminho relativo: o metadataBase do layout completa com SITE_URL. */
export const OG_IMAGE = { url: "/images/og-luh-moura.jpg", width: 1200, height: 630, alt: CLINIC.name } as const;

/** Prévia própria de uma página, no mesmo formato da padrão (1200x630, caminho relativo). */
type OgImage = { url: string; width: number; height: number; alt: string };

type PageSeo = { title: string; description: string; path: string; image?: OgImage };

/**
 * Metadata de página pública: título, descrição, URL canônica e Open Graph completo.
 * O Next.js troca o openGraph do layout pelo da página (não mescla os campos), então a imagem e o nome do site vão aqui.
 * Sem `image`, a prévia usa OG_IMAGE.
 */
export function pageMetadata({ title, description, path, image }: PageSeo): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: CLINIC.name,
      locale: "pt_BR",
      type: "website",
      images: [image ?? OG_IMAGE],
    },
  };
}
