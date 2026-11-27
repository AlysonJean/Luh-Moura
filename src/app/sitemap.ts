import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/clinic";

/** Rotas públicas indexáveis. Ao criar ou publicar uma página pública, inclua-a aqui. */
const ROUTES = ["", "/procedimentos", "/criolipolise-em-casa", "/tecnologia", "/metodologia", "/quem-somos", "/duvidas-frequentes", "/contato"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ROUTES.map((route) => ({
    url: `${SITE_URL}${route}`,
    lastModified: new Date(),
    changeFrequency: "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
