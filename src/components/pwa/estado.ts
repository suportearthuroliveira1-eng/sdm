"use client";

/**
 * Estado do PWA compartilhado entre telas: o convite de instalar do Android (que o Chrome dispara uma vez só,
 * cedo), se já está instalado e em que navegador ela está. Lido com useSyncExternalStore.
 */
export type BIPEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
export type Aparelho = "iphone" | "android" | "computador";
export type Navegador = "safari" | "chrome" | "outro-ios" | "dentro-de-app" | "outro";

let convite: BIPEvent | null = null;
const ouvintes = new Set<() => void>();
const avisar = () => ouvintes.forEach((f) => f());

export function guardarConvite(e: BIPEvent | null) {
  convite = e;
  avisar();
}
export function lerConvite() {
  return convite;
}
export function assinar(f: () => void) {
  ouvintes.add(f);
  return () => {
    ouvintes.delete(f);
  };
}

/** Aberto pelo ícone (já instalado). */
export function estaInstalado() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

export function aparelho(): Aparelho {
  const ua = navigator.userAgent;
  if (/iphone|ipad|ipod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "iphone";
  if (/android/i.test(ua)) return "android";
  return "computador";
}

/**
 * Navegador de dentro do Instagram, Facebook, TikTok etc.: lá não dá pra instalar.
 * No iPhone só o Safari instala (Chrome do iPhone novo também, mas o caminho é outro).
 */
export function navegador(): Navegador {
  const ua = navigator.userAgent;
  if (/FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|BytedanceWebview|Line\/|Snapchat|Pinterest|LinkedInApp|GSA\/|\bwv\)/i.test(ua)) return "dentro-de-app";
  if (aparelho() === "iphone") return /CriOS|FxiOS|EdgiOS|OPiOS/i.test(ua) ? "outro-ios" : "safari";
  if (/Chrome\//.test(ua) && !/SamsungBrowser|OPR|Edg/i.test(ua)) return "chrome";
  return "outro";
}
