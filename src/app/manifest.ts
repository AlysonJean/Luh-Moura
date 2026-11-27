import type { MetadataRoute } from "next";

// Permite salvar o site na tela inicial do celular com o ícone da marca.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Luh Moura Estética Avançada",
    short_name: "Luh Moura",
    description: "Estética avançada com protocolos personalizados, tecnologia e acolhimento.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF6F4",
    theme_color: "#FBF6F4",
    lang: "pt-BR",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
