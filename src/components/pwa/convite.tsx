"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { toast } from "@/components/ux/toaster";
import { aparelho, assinar, estaInstalado, lerConvite, navegador, type Aparelho, type Navegador } from "./estado";

const ADIADO = "sdm:convite-instalar";
const DIAS_ADIADO = 4;

/** Ícone "Compartilhar" do iPhone (quadrado com a seta pra cima), igual ao do Safari. */
export function IconeCompartilhar({ tamanho = 20 }: { tamanho?: number }) {
  return (
    <svg width={tamanho} height={tamanho} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M12 3v12" />
      <path d="m7.5 7.5 4.5-4.5 4.5 4.5" />
      <path d="M8 10H6.5A1.5 1.5 0 0 0 5 11.5v8A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-8a1.5 1.5 0 0 0-1.5-1.5H16" />
    </svg>
  );
}
function IconeMais() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M12 8.5v7M8.5 12h7" />
    </svg>
  );
}
function IconePontos({ vertical = true }: { vertical?: boolean }) {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      {vertical ? <><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></> : <><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></>}
    </svg>
  );
}

type Passo = { icone: React.ReactNode; t: string; d?: string };

/** Os passos certos pro aparelho e navegador dela (com o desenho do botão que ela tem que achar). */
export function passosInstalar(ap: Aparelho, nav: Navegador): Passo[] {
  if (nav === "dentro-de-app") {
    return ap === "iphone"
      ? [
          { icone: <IconePontos vertical={false} />, t: "Toque nos 3 pontinhos", d: "No canto de cima ou de baixo da tela." },
          { icone: <IconeCompartilhar />, t: "Toque em \"Abrir no navegador\"", d: "Ou \"Abrir no Safari\"." },
          { icone: <IconeMais />, t: "No Safari, instale o SDM", d: "O passo a passo aparece lá." },
        ]
      : [
          { icone: <IconePontos />, t: "Toque nos 3 pontinhos", d: "No canto de cima da tela." },
          { icone: <IconeCompartilhar />, t: "Toque em \"Abrir no Chrome\"", d: "Ou \"Abrir no navegador\"." },
          { icone: <IconeMais />, t: "No Chrome, toque em Instalar" },
        ];
  }
  if (ap === "iphone") {
    return nav === "outro-ios"
      ? [
          { icone: <IconeCompartilhar />, t: "Toque em Compartilhar", d: "O quadrado com a seta, no alto da tela, ao lado do endereço." },
          { icone: <IconeMais />, t: "Toque em \"Adicionar à Tela de Início\"", d: "Se não aparecer, toque em \"Ver mais\"." },
          { icone: <span className="text-sm font-extrabold">OK</span>, t: "Toque em \"Adicionar\"", d: "Pronto: o SDM aparece na tela do celular." },
        ]
      : [
          { icone: <IconeCompartilhar />, t: "Toque em Compartilhar", d: "O quadrado com a seta pra cima, embaixo da tela." },
          { icone: <IconeMais />, t: "Toque em \"Adicionar à Tela de Início\"", d: "Role a lista pra baixo se não aparecer de cara." },
          { icone: <span className="text-sm font-extrabold">OK</span>, t: "Toque em \"Adicionar\"", d: "Pronto: o SDM aparece na tela do celular." },
        ];
  }
  return [
    { icone: <IconePontos />, t: "Toque nos 3 pontinhos", d: "No canto de cima do Chrome." },
    { icone: <IconeMais />, t: "Toque em \"Instalar app\"", d: "Ou \"Adicionar à tela inicial\"." },
    { icone: <span className="text-sm font-extrabold">OK</span>, t: "Confirme", d: "Pronto: o SDM aparece na tela do celular." },
  ];
}

export function ListaPassos({ passos }: { passos: Passo[] }) {
  return (
    <ol className="m-0 flex list-none flex-col gap-2.5 p-0">
      {passos.map((p, i) => (
        <li key={p.t} className="oc-revela flex items-center gap-3 rounded-2xl border border-line bg-bg/60 p-3" style={{ animationDelay: `${120 + i * 140}ms` }}>
          <span className="relative grid size-11 shrink-0 place-items-center rounded-xl bg-sel text-accent-2">
            {p.icone}
            <span className="absolute -left-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-accent text-[0.6875rem] font-extrabold text-accent-ink">{i + 1}</span>
          </span>
          <span className="flex flex-col">
            <span className="font-bold leading-snug">{p.t}</span>
            {p.d ? <span className="text-[0.875rem] leading-snug text-text-2">{p.d}</span> : null}
          </span>
        </li>
      ))}
    </ol>
  );
}

const nada = () => () => {};

/**
 * Convite pra instalar, embaixo da tela do app (só no celular, só pra quem ainda não instalou).
 * Android com Chrome: instala com 1 toque. iPhone: abre os passos com o desenho do botão.
 * Instagram/Facebook/TikTok: explica como abrir no navegador (de dentro deles não instala).
 */
export function ConviteInstalar() {
  const path = usePathname();
  const convite = useSyncExternalStore(assinar, lerConvite, () => null);
  const amb = useSyncExternalStore(nada, () => `${aparelho()}|${navegador()}|${estaInstalado() ? 1 : 0}`, () => "computador|outro|1");
  const [ap, nav, inst] = amb.split("|") as [Aparelho, Navegador, string];
  const [visivel, setVisivel] = useState(false);
  const [aberto, setAberto] = useState(false);

  useEffect(() => {
    let adiado = false;
    try {
      const v = Number(localStorage.getItem(ADIADO) ?? 0);
      adiado = Date.now() - v < DIAS_ADIADO * 86_400_000;
    } catch {}
    if (adiado) return;
    const t = setTimeout(() => setVisivel(true), 3500);
    return () => clearTimeout(t);
  }, []);

  if (inst === "1" || ap === "computador" || !visivel || path?.startsWith("/app/a03")) return null;

  const adiar = () => {
    try {
      localStorage.setItem(ADIADO, String(Date.now()));
    } catch {}
    setVisivel(false);
    setAberto(false);
  };
  const instalar = async () => {
    if (convite) {
      await convite.prompt();
      const r = await convite.userChoice;
      if (r.outcome === "accepted") setVisivel(false);
      return;
    }
    setAberto(true);
  };
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(`${location.origin}/app`);
      toast("Link copiado. Cole no navegador.");
    } catch {
      toast(`${location.origin}/app`);
    }
  };
  const dentro = nav === "dentro-de-app";

  return (
    <>
      <div className="fixed inset-x-0 bottom-[calc(max(env(safe-area-inset-bottom),12px)+76px)] z-30 flex justify-center px-3 lg:hidden">
        <div className="sobe flex w-full max-w-md items-center gap-3 rounded-2xl border border-accent/50 bg-surface p-3 shadow-[0_14px_36px_rgba(0,0,0,0.55)]">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-sel text-accent-2"><IconeMais /></span>
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="font-bold leading-snug">{dentro ? "Abra no navegador" : "Coloque o SDM na tela"}</span>
            <span className="text-[0.8125rem] leading-snug text-text-2">{dentro ? "Daqui não dá pra instalar." : "Abre num toque, como um app."}</span>
          </span>
          <button type="button" onClick={instalar} className="min-h-11 shrink-0 rounded-xl bg-accent px-3.5 text-[0.9375rem] font-bold text-accent-ink">
            {convite ? "Instalar" : "Como?"}
          </button>
          <button type="button" onClick={adiar} aria-label="Agora não" className="grid size-11 shrink-0 place-items-center rounded-xl text-muted">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      </div>

      {aberto ? (
        <div className="fixed inset-0 z-[65] flex items-end justify-center lg:items-center" role="dialog" aria-modal="true" aria-label="Como instalar o SDM">
          <button type="button" aria-label="Fechar" className="absolute inset-0 bg-black/65" onClick={() => setAberto(false)} />
          <div className="sobe relative flex max-h-[88dvh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-t-3xl border border-line bg-surface p-5 pb-[max(env(safe-area-inset-bottom),20px)] lg:rounded-3xl">
            <span aria-hidden className="mx-auto h-1.5 w-12 rounded-full bg-line-2" />
            <div className="flex flex-col gap-1">
              <span className="kk">{dentro ? "VOCÊ ESTÁ DENTRO DE OUTRO APP" : ap === "iphone" ? "NO IPHONE" : "NO ANDROID"}</span>
              <h2 className="m-0 text-[1.375rem] font-bold leading-tight">{dentro ? "Abra o SDM no navegador" : "Coloque o SDM na tela do celular"}</h2>
              <p className="tx">{dentro ? "O Instagram, o Facebook e o TikTok abrem links num navegador deles, que não instala app. É só abrir no navegador do celular." : "Depois é só tocar no ícone, como qualquer app. Sem procurar link."}</p>
            </div>
            <ListaPassos passos={passosInstalar(ap, nav)} />
            {dentro ? <button type="button" className="b2" onClick={copiar}>Copiar o link do SDM</button> : null}
            {ap === "iphone" && nav === "safari" ? (
              <div className="flex flex-col items-center gap-1 text-accent-2" aria-hidden>
                <span className="text-[0.8125rem] font-semibold">O botão Compartilhar fica aqui embaixo</span>
                <span className="desce"><IconeCompartilhar tamanho={26} /></span>
              </div>
            ) : null}
            <div className="grid grid-cols-2 gap-2">
              <Link href="/app/a03" className="b2 no-underline" onClick={() => setAberto(false)}>Ver com calma</Link>
              <button type="button" className="b1" onClick={() => setAberto(false)}>Entendi</button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
