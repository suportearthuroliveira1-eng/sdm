"use client";

import { useEffect, useState } from "react";
import { toast } from "@/components/ux/toaster";
import { estaInstalado, guardarConvite, type BIPEvent } from "./estado";

const MARCOU = "sdm:instalado-marcado";

/** Marca "instalou" no cadastro dela (uma vez por aparelho), quando o app abre pelo ícone. */
async function marcarInstalado() {
  try {
    if (localStorage.getItem(MARCOU)) return;
  } catch {}
  const r = await fetch("/api/app/installed", { method: "POST" }).catch(() => null);
  if (r?.ok) {
    try {
      localStorage.setItem(MARCOU, "1");
    } catch {}
  }
}

/**
 * Camada do PWA, uma vez no layout: registra o service worker, guarda o convite de instalar,
 * avisa quando a internet cai e quando tem versão nova (ela escolhe a hora de atualizar).
 */
export function Pwa() {
  const [novaVersao, setNovaVersao] = useState<ServiceWorker | null>(null);
  const [offline, setOffline] = useState(false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      guardarConvite(e as BIPEvent);
    };
    const onInstalled = () => {
      guardarConvite(null);
      toast("Pronto: o SDM está na tela do seu celular");
      void marcarInstalado();
    };
    const onOff = () => setOffline(true);
    const onOn = () => setOffline(false);
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("offline", onOff);
    window.addEventListener("online", onOn);
    const t = setTimeout(() => setOffline(!navigator.onLine), 0);
    if (estaInstalado() && location.pathname.startsWith("/app")) void marcarInstalado();

    let parar = () => {};
    let recarregou = false;
    const onController = () => {
      if (recarregou) return;
      recarregou = true;
      location.reload();
    };
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", onController);
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .then((reg) => {
          // só é "versão nova" se já tinha uma rodando (na 1ª instalação não pergunta nada)
          const ver = (w: ServiceWorker | null) => {
            if (w && navigator.serviceWorker.controller) setNovaVersao(w);
          };
          ver(reg.waiting);
          reg.addEventListener("updatefound", () => {
            const w = reg.installing;
            w?.addEventListener("statechange", () => {
              if (w.state === "installed") ver(w);
            });
          });
          // app aberto por muito tempo: confere de hora em hora e quando volta pra ele
          const conferir = () => reg.update().catch(() => {});
          const iv = setInterval(conferir, 60 * 60 * 1000);
          const onVis = () => document.visibilityState === "visible" && conferir();
          document.addEventListener("visibilitychange", onVis);
          parar = () => {
            clearInterval(iv);
            document.removeEventListener("visibilitychange", onVis);
          };
        })
        .catch(() => {});
    }
    return () => {
      parar();
      clearTimeout(t);
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("offline", onOff);
      window.removeEventListener("online", onOn);
      if ("serviceWorker" in navigator) navigator.serviceWorker.removeEventListener("controllerchange", onController);
    };
  }, []);

  return (
    <>
      {offline ? (
        <div role="status" className="fixed inset-x-0 top-0 z-[70] flex justify-center px-4 pt-[max(env(safe-area-inset-top),8px)]">
          <span className="toast-in flex items-center gap-2 rounded-full border border-c-amber/60 bg-surface px-4 py-2 text-sm font-semibold shadow-[0_8px_24px_rgba(0,0,0,0.45)]">
            <span aria-hidden className="size-2.5 rounded-full bg-c-amber" /> Sem internet. O que você fez está salvo.
          </span>
        </div>
      ) : null}
      {novaVersao ? (
        <div role="dialog" aria-label="Versão nova do app" className="fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),12px)+76px)] z-[70] flex justify-center px-4 lg:bottom-6">
          <div className="toast-in flex w-full max-w-sm items-center gap-3 rounded-2xl border border-accent/60 bg-surface p-3.5 shadow-[0_12px_32px_rgba(0,0,0,0.5)]">
            <span className="flex flex-1 flex-col">
              <span className="font-bold leading-snug">Tem novidade no app</span>
              <span className="text-[0.8125rem] text-text-2">Toque pra atualizar. Leva 2 segundos.</span>
            </span>
            <button type="button" className="b1 min-h-11 w-auto shrink-0 px-4" onClick={() => novaVersao.postMessage({ type: "SKIP_WAITING" })}>Atualizar</button>
          </div>
        </div>
      ) : null}
    </>
  );
}
