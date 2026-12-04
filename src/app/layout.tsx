import type { Metadata, Viewport } from "next";
import { cookies } from "next/headers";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Pwa } from "@/components/pwa/pwa";
import { NavProgress } from "@/components/ux/nav-progress";
import { Toaster } from "@/components/ux/toaster";
import { cssDoTema } from "@/lib/domain/tema";
import { temaApp } from "@/lib/server/config-app";
import { marcaApp } from "@/lib/server/marca";
import splash from "@/lib/domain/splash.json";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const METADATA_BASE: Metadata = {
  title: { default: "SDM", template: "%s · SDM" },
  description: "Sistema Dólar Mundial · área da aluna",
  applicationName: "SDM",
  // tela de abertura no iPhone (uma por tamanho de tela; geradas em public/splash)
  appleWebApp: { capable: true, title: "SDM", statusBarStyle: "black-translucent", startupImage: splash },
  formatDetection: { telephone: false },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

/** Ícone trocado em Admin → Marca vale pra aba do navegador e pro atalho do iPhone. */
export async function generateMetadata(): Promise<Metadata> {
  const { icone } = await marcaApp();
  return icone ? { ...METADATA_BASE, icons: { icon: [{ url: icone }], apple: [{ url: icone }] } } : METADATA_BASE;
}

export const viewport: Viewport = {
  themeColor: "#0E0C13",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const tema = await temaApp();
  const letra = (await cookies()).get("letra")?.value;
  return (
    <html lang="pt-BR" className={`${jakarta.variable} h-full antialiased`} data-animacoes={tema && !tema.animacoes ? "off" : undefined} data-letra={letra === "grande" || letra === "enorme" ? letra : undefined}>
      {/* Aparência do Admin → Aparência (só cores validadas #RRGGBB entram aqui) */}
      {tema ? <head><style dangerouslySetInnerHTML={{ __html: cssDoTema(tema) }} /></head> : null}
      <body className="min-h-full">
        <NavProgress />
        {children}
        <Toaster />
        <Pwa />
      </body>
    </html>
  );
}
