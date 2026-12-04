import type { MetadataRoute } from "next";
import { marcaApp } from "@/lib/server/marca";

/** Lê o ícone do Admin → Marca a cada pedido (não fica congelado no build). */
export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { icone } = await marcaApp();
  const tipo = icone?.endsWith(".jpg") ? "image/jpeg" : icone?.endsWith(".webp") ? "image/webp" : "image/png";
  return {
    id: "/app",
    name: "SDM · Sistema Dólar Mundial",
    short_name: "SDM",
    description: "Seu caminho pra ganhar em dólar, um passo por dia, com a Amanda Gomes. Aulas, IA e o passo a passo do seu produto.",
    start_url: "/app?origem=icone",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    dir: "ltr",
    categories: ["education", "business", "productivity"],
    prefer_related_applications: false,
    orientation: "portrait",
    background_color: "#0E0C13",
    theme_color: "#0E0C13",
    lang: "pt-BR",
    // atalhos: segurar o ícone no Android (e no computador) abre direto aqui
    shortcuts: [
      { name: "Meu próximo passo", short_name: "Próximo passo", url: "/app?origem=atalho", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Aulas", short_name: "Aulas", url: "/app/l01?origem=atalho", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Perguntar pra Professora", short_name: "Professora", url: "/app/q01?origem=atalho", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
      { name: "Meus produtos", short_name: "Produtos", url: "/app/v01?origem=atalho", icons: [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }] },
    ],
    // prints que o Android mostra na hora de instalar
    screenshots: [
      { src: "/screenshots/celular-1.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Seu próximo passo, um de cada vez" },
      { src: "/screenshots/celular-2.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Aulas com o que fazer depois de cada uma" },
      { src: "/screenshots/celular-3.png", sizes: "780x1688", type: "image/png", form_factor: "narrow", label: "Entre com o e-mail da sua compra" },
      { src: "/screenshots/computador-1.png", sizes: "1440x900", type: "image/png", form_factor: "wide", label: "O SDM no computador" },
    ],
    icons: [
      ...(icone ? [{ src: icone, sizes: "512x512", type: tipo }, { src: icone, sizes: "192x192", type: tipo }, { src: icone, sizes: "512x512", type: tipo, purpose: "maskable" as const }] : []),
      ...(icone ? [] : [{ src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" as const }]),
    ],
  };
}
