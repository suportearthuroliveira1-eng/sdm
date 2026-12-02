"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Icone, type NomeIcone } from "@/components/ui/icone";

type Item = { label: string; href: string; icone: NomeIcone; dica?: string };
type Grupo = { t: string; itens: Item[]; recolhido?: boolean };

/** Menu do admin: poucos grupos, nomes do dia a dia; o que é técnico fica em "Configurações avançadas". */
export const MENU: Grupo[] = [
  {
    t: "Dia a dia",
    itens: [
      { label: "Início", href: "/admin", icone: "grafico" },
      { label: "Alunas", href: "/admin/alunas", icone: "pessoa", dica: "Criar aluna, senha, zerar" },
      { label: "Pedidos de afiliação", href: "/admin/afiliacao", icone: "check" },
    ],
  },
  {
    t: "Aulas",
    itens: [
      { label: "Gravação das aulas", href: "/admin/gravacao", icone: "play", dica: "O que já foi gravado" },
      { label: "Aulas no app", href: "/admin/aulas", icone: "livro", dica: "Vídeo, capa, ordem" },
    ],
  },
  {
    t: "Vendas",
    itens: [
      { label: "Entrega automática", href: "/admin/entrega", icone: "carta", dica: "Compra → e-mail com acesso" },
      { label: "Hubla e acessos", href: "/admin/acessos", icone: "carrinho" },
      { label: "País Oculto", href: "/admin/pais-oculto", icone: "globo" },
      { label: "Material do SDM", href: "/admin/kit", icone: "kit" },
    ],
  },
  {
    t: "Cara do app",
    itens: [
      { label: "Foto, ícone e nome", href: "/admin/marca", icone: "pessoa" },
      { label: "Cores", href: "/admin/aparencia", icone: "olho" },
      { label: "Textos do app", href: "/admin/fluxo", icone: "ficha" },
      { label: "Perguntas do diagnóstico", href: "/admin/diagnostico", icone: "lampada" },
    ],
  },
  {
    t: "Configurações avançadas",
    recolhido: true,
    itens: [
      { label: "Inteligência artificial", href: "/admin/ia", icone: "varinha" },
      { label: "Time do admin", href: "/admin/time", icone: "escudo" },
      { label: "Chaves (OpenAI, Hubla)", href: "/admin/chaves", icone: "cadeado" },
      { label: "Todas as configurações", href: "/admin/config", icone: "passos" },
    ],
  },
];

const ativo = (path: string, href: string) => (href === "/admin" ? path === "/admin" : path.startsWith(href));

function Lista({ path, onIr }: { path: string; onIr?: () => void }) {
  return (
    <div className="flex flex-col gap-4">
      {MENU.map((g) => {
        const conteudo = g.itens.map((s) => {
          const on = ativo(path, s.href);
          return (
            <Link key={s.href} href={s.href} onClick={onIr} aria-current={on ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 py-1.5 no-underline ${on ? "bg-sel text-text" : "text-text-2 hover:bg-surface hover:text-text"}`}>
              <span className={on ? "text-accent" : "text-muted"}><Icone nome={s.icone} tamanho={18} /></span>
              <span className="flex min-w-0 flex-col">
                <span className={`text-[0.95rem] ${on ? "font-bold" : "font-medium"}`}>{s.label}</span>
                {s.dica ? <span className="truncate text-[0.75rem] text-muted">{s.dica}</span> : null}
              </span>
            </Link>
          );
        });
        if (g.recolhido) {
          const dentro = g.itens.some((s) => ativo(path, s.href));
          return (
            <details key={g.t} open={dentro} className="group">
              <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between px-3 text-[0.75rem] font-bold uppercase tracking-wider text-muted [&::-webkit-details-marker]:hidden">
                {g.t} <span aria-hidden className="text-base transition group-open:rotate-90">›</span>
              </summary>
              <div className="flex flex-col gap-0.5 pt-1">{conteudo}</div>
            </details>
          );
        }
        return (
          <div key={g.t} className="flex flex-col gap-0.5">
            <span className="px-3 pb-1 text-[0.75rem] font-bold uppercase tracking-wider text-muted">{g.t}</span>
            {conteudo}
          </div>
        );
      })}
    </div>
  );
}

/** Computador: menu fixo na lateral. Celular e tablet: barra no topo com o botão "Menu". */
export function AdminNav({ email, papel, rodape }: { email: string; papel: string; rodape: React.ReactNode }) {
  const path = usePathname();
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    document.body.style.overflow = aberto ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [aberto]);
  const atual = MENU.flatMap((g) => g.itens).find((s) => ativo(path, s.href));
  const marca = (
    <Link href="/admin" className="flex items-center gap-2.5 no-underline">
      <span aria-hidden className="flex size-9 items-center justify-center rounded-[10px] bg-accent text-xs font-bold text-accent-ink">SDM</span>
      <span className="flex flex-col"><span className="text-sm font-bold text-text">Admin</span><span className="text-[0.75rem] text-muted">{papel === "admin" ? "Acesso total" : papel === "suporte" ? "Suporte" : "Conteúdo"}</span></span>
    </Link>
  );
  return (
    <>
      {/* computador */}
      <aside className="sticky top-0 hidden h-dvh w-[248px] shrink-0 flex-col gap-5 overflow-y-auto border-r border-line bg-side px-3 py-5 lg:flex">
        <div className="px-2">{marca}</div>
        <Lista path={path} />
        <div className="mt-auto flex flex-col gap-2 px-2 pt-4">
          <span className="truncate text-[0.75rem] text-muted">{email}</span>
          {rodape}
        </div>
      </aside>

      {/* celular e tablet */}
      <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-line bg-side/95 px-4 py-2.5 backdrop-blur lg:hidden">
        {marca}
        <span className="min-w-0 flex-1 truncate text-right text-sm font-semibold text-text-2">{atual?.label}</span>
        <button type="button" onClick={() => setAberto(true)} aria-expanded={aberto} className="flex min-h-11 items-center gap-2 rounded-xl border border-line-2 px-3.5 text-[0.95rem] font-semibold text-text">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
          Menu
        </button>
      </header>
      {aberto ? (
        <div className="fixed inset-0 z-40 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu do admin">
          <button type="button" aria-label="Fechar o menu" className="absolute inset-0 bg-black/60" onClick={() => setAberto(false)} />
          <div className="surge absolute inset-y-0 right-0 flex w-[min(340px,88vw)] flex-col gap-5 overflow-y-auto bg-side px-3 py-4">
            <div className="flex items-center justify-between px-2">
              {marca}
              <button type="button" onClick={() => setAberto(false)} className="flex min-h-11 items-center rounded-xl border border-line-2 px-3.5 font-semibold text-text">Fechar</button>
            </div>
            <Lista path={path} onIr={() => setAberto(false)} />
            <div className="mt-auto flex flex-col gap-2 px-2 pt-2">
              <span className="truncate text-[0.75rem] text-muted">{email}</span>
              {rodape}
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
