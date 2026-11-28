"use client";

import { useState } from "react";

const OPCOES = [
  { k: "normal", t: "Normal", tam: "text-[0.95rem]" },
  { k: "grande", t: "Grande", tam: "text-[1.1rem]" },
  { k: "enorme", t: "Enorme", tam: "text-[1.25rem]" },
] as const;

/** Aplica no html e guarda num cookie (o servidor já desenha a página no tamanho certo). */
function aplicarLetra(k: string) {
  const html = window.document.documentElement;
  if (k === "normal") html.removeAttribute("data-letra");
  else html.setAttribute("data-letra", k);
  window.document.cookie = `letra=${k}; path=/; max-age=31536000; samesite=lax`;
}

/** Tamanho da letra do app (fica salvo neste aparelho). */
export function TamanhoLetra({ inicial, compacto = false }: { inicial: string; compacto?: boolean }) {
  const [atual, setAtual] = useState(inicial || "normal");
  const escolher = (k: string) => {
    setAtual(k);
    aplicarLetra(k);
  };
  return (
    <div className="flex flex-col gap-2">
      {compacto ? null : <span className="text-[0.95rem] font-bold">Tamanho da letra</span>}
      <div role="radiogroup" aria-label="Tamanho da letra" className="grid grid-cols-3 gap-2">
        {OPCOES.map((o) => (
          <button
            key={o.k}
            type="button"
            role="radio"
            aria-checked={atual === o.k}
            onClick={() => escolher(o.k)}
            className={`flex min-h-14 flex-col items-center justify-center rounded-xl border-2 font-bold ${atual === o.k ? "border-accent bg-sel text-text" : "border-line-2 text-text-2"}`}
          >
            <span className={o.tam}>Aa</span>
            <span className="text-[0.8rem] font-semibold">{o.t}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
