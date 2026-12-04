"use client";

import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";
import { toast } from "@/components/ux/toaster";
import { ListaPassos, passosInstalar } from "./convite";
import { aparelho, assinar, estaInstalado, lerConvite, navegador, type Aparelho, type Navegador } from "./estado";

const nada = () => () => {};
const NOME: Record<"iphone" | "android", string> = { iphone: "iPhone", android: "Android" };

/**
 * A03 · instalar. Detecta o celular e o navegador: Android com Chrome instala com 1 toque;
 * iPhone mostra os passos com o desenho do botão; dentro do Instagram/Facebook explica como abrir no navegador.
 */
export function InstallGuide() {
  const router = useRouter();
  const convite = useSyncExternalStore(assinar, lerConvite, () => null);
  const amb = useSyncExternalStore(nada, () => `${aparelho()}|${navegador()}|${estaInstalado() ? 1 : 0}`, () => "iphone|safari|0");
  const [apDetectado, nav, inst] = amb.split("|") as [Aparelho, Navegador, string];
  const [escolha, setEscolha] = useState<"iphone" | "android" | null>(null);
  const ap: "iphone" | "android" = escolha ?? (apDetectado === "android" ? "android" : "iphone");
  // escolheu outro celular (ex.: vendo no computador): mostra o caminho do navegador padrão dele
  const navDoPasso: Navegador = escolha && escolha !== apDetectado ? (escolha === "iphone" ? "safari" : "chrome") : nav;
  const [busy, setBusy] = useState(false);

  const instalei = async () => {
    setBusy(true);
    const r = await fetch("/api/app/installed", { method: "POST" }).catch(() => null);
    router.push(r?.ok ? "/app" : "/app/a01");
  };

  if (inst === "1") {
    return (
      <>
        <div className="good">O SDM já está instalado: você abriu pelo ícone. Pode seguir.</div>
        <button type="button" className="b1" onClick={instalei} disabled={busy}>Continuar</button>
      </>
    );
  }

  return (
    <>
      <div role="radiogroup" aria-label="Seu celular" className="grid grid-cols-2 gap-2">
        {(["iphone", "android"] as const).map((d) => (
          <button
            key={d}
            type="button"
            role="radio"
            aria-checked={ap === d}
            onClick={() => setEscolha(d)}
            className={`min-h-11 cursor-pointer rounded-[22px] border px-3.5 text-sm text-text ${ap === d ? "border-accent bg-sel font-bold" : "border-line-2 bg-surface"}`}
          >
            {NOME[d]}
          </button>
        ))}
      </div>

      {convite && ap === "android" ? (
        <button
          type="button"
          className="b1"
          onClick={async () => {
            await convite.prompt();
            if ((await convite.userChoice).outcome === "accepted") {
              toast("Instalado");
              await instalei();
            }
          }}
        >
          Instalar agora (1 toque)
        </button>
      ) : null}

      {navDoPasso === "dentro-de-app" ? (
        <div className="warn">Você abriu o link de dentro do Instagram, Facebook ou TikTok. Daí não dá pra instalar: siga os passos pra abrir no navegador.</div>
      ) : null}

      <ListaPassos passos={passosInstalar(ap, navDoPasso)} />

      {navDoPasso === "dentro-de-app" ? (
        <button
          type="button"
          className="b2"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(`${location.origin}/app`);
              toast("Link copiado. Cole no navegador.");
            } catch {
              toast(`${location.origin}/app`);
            }
          }}
        >
          Copiar o link do SDM
        </button>
      ) : ap === "iphone" && navDoPasso !== "safari" ? (
        <div className="warn">No iPhone, o jeito mais fácil é pelo Safari (a bússola azul).</div>
      ) : null}

      <button type="button" className={convite && ap === "android" ? "b2" : "b1"} onClick={instalei} disabled={busy}>Já instalei</button>
    </>
  );
}
