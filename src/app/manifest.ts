import type { MetadataRoute } from "next";

/*
 * Permite salvar o site na tela inicial do celular com o ícone da marca.
 * - "any" (icon-letras-*): só as letras LM do monograma oficial, o mesmo desenho do src/app/icon.png. No Chrome
 *   Android a aba e a grade de abas usam este ícone de 192 px (ele concorre com o icon.png), então ele precisa ser
 *   legível em 16 dp. O monograma inteiro do kit vira mancha nesse tamanho.
 * - "maskable": o Icone-App Escuro do kit (monograma completo, quadrado cheio), reduzido a 95% sobre fundo Noir para
 *   caber na zona segura. É o que vai para a tela inicial do Android. No iPhone vale o src/app/apple-icon.png, do kit.
 * O /brand/icon-512.png (ícone oficial do kit) continua sendo o logo do JSON-LD da home: não troque por estes.
 *
 * As letras recortadas (icon-letras-*, src/app/icon.png e src/app/favicon.ico) são uma versão reduzida PROVISÓRIA,
 * fora do kit, pendente de aprovação da designer. Gerador, plano B e comparações: imagens-site/favicon/ (fora do git).
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Luh Moura Estética Avançada",
    short_name: "Luh Moura",
    description: "Estética avançada com protocolos personalizados, tecnologia e acolhimento.",
    start_url: "/",
    display: "standalone",
    background_color: "#FBF6F4",
    theme_color: "#FBF6F4",
    lang: "pt-BR",
    icons: [
      { src: "/brand/icon-letras-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/brand/icon-letras-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/brand/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
