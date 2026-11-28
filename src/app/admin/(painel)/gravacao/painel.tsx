"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { anotarAula, marcarFase, marcarParou } from "@/lib/actions/gravacao";
import { aplicarMarca, fase, type AulaV7, type Gravacao, type ModV7, type StatusGravacao } from "@/lib/domain/gravacao";

type Filtro = "todas" | "falta" | "editar" | "subir" | "ar" | "semapp" | "app";
const FILTROS: [Filtro, string][] = [["todas", "Todas"], ["falta", "Falta gravar"], ["editar", "Falta editar"], ["subir", "Falta subir"], ["ar", "No ar"], ["semapp", "Grava já (sem App)"], ["app", "Precisa do App"]];
const COR = { rec: "var(--danger)", edit: "var(--c-sky)", live: "var(--ok)" };

function Barra({ r, e, g, n, alta = 10 }: { r: number; e: number; g: number; n: number; alta?: number }) {
  return (
    <div className="flex overflow-hidden rounded-full bg-line" style={{ height: alta }} aria-hidden>
      <i className="block transition-[width] duration-500" style={{ width: `${(r / n) * 100}%`, background: COR.live }} />
      <i className="block transition-[width] duration-500" style={{ width: `${((e - r) / n) * 100}%`, background: COR.edit }} />
      <i className="block transition-[width] duration-500" style={{ width: `${((g - e) / n) * 100}%`, background: COR.rec }} />
    </div>
  );
}

export function PainelGravacao({ mods, aulas, inicial }: { mods: ModV7[]; aulas: AulaV7[]; inicial: Gravacao }) {
  const router = useRouter();
  const [est, setEst] = useState<Record<string, StatusGravacao>>(inicial.aulas);
  const [parou, setParou] = useState<string | null>(inicial.parou);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busca, setBusca] = useState("");
  const [abertos, setAbertos] = useState<Set<string>>(() => new Set([inicial.parou ? (aulas.find((a) => a.k === inicial.parou)?.mod ?? "M0") : "M0"]));
  const [erro, setErro] = useState("");

  // o que o resto do time marcou chega a cada 20 s
  useEffect(() => {
    const t = setInterval(() => router.refresh(), 20000);
    return () => clearInterval(t);
  }, [router]);
  const [base, setBase] = useState(inicial);
  if (base !== inicial) {
    setBase(inicial);
    setEst(inicial.aulas);
    setParou(inicial.parou);
  }

  const passa = (a: AulaV7) => {
    const f = fase(est[a.k]);
    if (busca) {
      const q = busca.toLowerCase();
      if (!a.id.toLowerCase().includes(q) && !a.titulo.toLowerCase().includes(q)) return false;
    }
    return filtro === "falta" ? f === 0 : filtro === "editar" ? f === 1 : filtro === "subir" ? f === 2 : filtro === "ar" ? f === 3 : filtro === "app" ? a.app : filtro === "semapp" ? !a.app : true;
  };
  const tot = useMemo(() => {
    let g = 0, e = 0, r = 0, min = 0;
    for (const a of aulas) { const f = fase(est[a.k]); if (f >= 1) g++; if (f >= 2) e++; if (f >= 3) r++; min += a.min; }
    return { n: aulas.length, g, e, r, h: (min / 60).toFixed(1).replace(".", ",") };
  }, [aulas, est]);

  const marcar = async (a: AulaV7, campo: "gravada" | "editada" | "noar") => {
    const on = !est[a.k]?.[campo];
    setEst((s) => ({ ...s, [a.k]: aplicarMarca(s[a.k] ?? {}, campo, on) }));
    const r = await marcarFase(a.k, campo, on).catch(() => ({ erro: "Sem conexão." }));
    setErro(r.erro ? `Não salvou ${a.id}: ${r.erro} Tente de novo.` : "");
  };
  const anotar = async (a: AulaV7, campo: "data" | "obs", valor: string) => {
    if ((est[a.k]?.[campo] ?? "") === valor) return;
    setEst((s) => ({ ...s, [a.k]: { ...(s[a.k] ?? {}), [campo]: valor } }));
    const r = await anotarAula(a.k, campo, valor).catch(() => ({ erro: "Sem conexão." }));
    setErro(r.erro ? `Não salvou a anotação de ${a.id}.` : "");
  };
  const pararAqui = async (k: string) => {
    const novo = parou === k ? null : k;
    setParou(novo);
    const r = await marcarParou(novo).catch(() => ({ erro: "Sem conexão." }));
    setErro(r.erro ? "Não salvou onde parou. Tente de novo." : "");
  };
  const irParou = () => {
    const a = aulas.find((x) => x.k === parou);
    if (!a) return;
    setFiltro("todas");
    setBusca("");
    setAbertos((s) => new Set(s).add(a.mod));
    setTimeout(() => document.getElementById(`a-${a.k}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
  };
  const aulaParou = aulas.find((a) => a.k === parou);

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
        {[
          { v: tot.n, t: `aulas · ${tot.h} h de vídeo`, c: "var(--text)" },
          { v: tot.n - tot.g, t: "falta gravar", c: "var(--text)" },
          { v: tot.g, t: "gravadas", c: COR.rec },
          { v: tot.e, t: "editadas", c: COR.edit },
          { v: tot.r, t: "no ar", c: COR.live },
        ].map((x, i) => (
          <div key={x.t} className={`acd gap-1 ${i === 0 ? "col-span-2 sm:col-span-1" : ""}`}>
            <b className="text-[1.8rem] leading-none tabular-nums" style={{ color: x.c }}>{x.v}</b>
            <span className="text-[0.82rem] font-semibold text-muted">{x.t}</span>
          </div>
        ))}
      </div>
      <Barra r={tot.r} e={tot.e} g={tot.g} n={tot.n} alta={12} />
      <div className="flex flex-wrap gap-x-4 gap-y-1 text-[0.82rem] text-text-2">
        {[[COR.live, "No ar"], [COR.edit, "Editada, falta subir"], [COR.rec, "Gravada, falta editar"], ["var(--line)", "Falta gravar"]].map(([c, t]) => (
          <span key={t} className="flex items-center gap-1.5"><i className="inline-block size-2.5 rounded-sm" style={{ background: c }} />{t}</span>
        ))}
      </div>

      {aulaParou ? (
        <div className="flex flex-wrap items-center gap-3 rounded-2xl border-[1.5px] border-warn-line bg-warn-bg p-3.5">
          <span className="flex min-w-[200px] flex-1 flex-col"><span className="text-[0.8rem] font-semibold text-warn">Onde a gente parou</span><b>{aulaParou.id} · {aulaParou.titulo}</b></span>
          <button type="button" className="ab1" onClick={irParou}>Ir pra essa aula</button>
        </div>
      ) : null}

      <div className="sticky top-0 z-10 flex flex-wrap items-center gap-2 bg-bg py-2">
        <input type="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar aula (número ou nome)" aria-label="Buscar aula" className="ain min-w-0 flex-[1_1_220px]" />
        <div className="flex max-w-full gap-1.5 overflow-x-auto pb-0.5" role="group" aria-label="Mostrar">
          {FILTROS.map(([k, t]) => (
            <button key={k} type="button" aria-pressed={filtro === k} onClick={() => setFiltro(k)} className={`h-9 shrink-0 rounded-full border px-3 text-[0.85rem] font-semibold ${filtro === k ? "border-accent bg-accent text-accent-ink" : "border-line-2 text-text-2"}`}>{t}</button>
          ))}
        </div>
      </div>
      {erro ? <p role="alert" className="m-0 text-sm text-danger">{erro}</p> : null}

      {mods.map((m) => {
        const todas = aulas.filter((a) => a.mod === m.id);
        const vis = todas.filter(passa);
        if (!vis.length) return null;
        const n = todas.length;
        const r = todas.filter((a) => fase(est[a.k]) === 3).length, e = todas.filter((a) => fase(est[a.k]) >= 2).length, g = todas.filter((a) => fase(est[a.k]) >= 1).length;
        const aberto = abertos.has(m.id) || filtro !== "todas" || Boolean(busca);
        return (
          <details key={m.id} open={aberto} onToggle={(ev) => { const o = (ev.target as HTMLDetailsElement).open; setAbertos((s) => { const x = new Set(s); if (o) x.add(m.id); else x.delete(m.id); return x; }); }} className="group overflow-hidden rounded-2xl border border-line bg-surface">
            <summary className="flex cursor-pointer list-none items-center gap-3 p-4 [&::-webkit-details-marker]:hidden">
              <span className="grid h-9 min-w-12 place-items-center rounded-xl bg-sel px-2 font-bold text-accent-2">{m.id === "BONUS" ? "Bônus" : m.id}</span>
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[0.72rem] font-bold uppercase tracking-wider text-muted">{m.grupo}</span>
                <b>{m.nome}</b>
                <Barra r={r} e={e} g={g} n={n} alta={7} />
              </span>
              <span className="whitespace-nowrap text-right text-[0.85rem] tabular-nums text-text-2">{r}/{n} no ar<br /><span className="text-muted">{todas.reduce((s, a) => s + a.min, 0)} min</span></span>
              <span aria-hidden className="text-muted transition group-open:rotate-90">›</span>
            </summary>
            <div className="flex flex-col border-t border-line">
              {vis.map((a) => {
                const s = est[a.k] ?? {};
                const aqui = parou === a.k;
                const bt = (campo: "gravada" | "editada" | "noar", rot: string, cor: string) => (
                  <button type="button" aria-pressed={Boolean(s[campo])} onClick={() => void marcar(a, campo)} className="inline-flex h-10 items-center gap-2 rounded-xl border-[1.5px] px-3 text-[0.85rem] font-semibold" style={s[campo] ? { borderColor: cor, color: cor, background: `color-mix(in srgb, ${cor} 14%, transparent)` } : { borderColor: "var(--line-2)", color: "var(--text-2)" }}>
                    <span className="grid size-4 place-items-center rounded border-2 border-current text-[0.65rem] leading-none" style={s[campo] ? { background: cor, color: "var(--bg)" } : undefined}>{s[campo] ? "✓" : ""}</span>
                    {rot}
                  </button>
                );
                return (
                  <article key={a.k} id={`a-${a.k}`} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 border-b border-line px-4 py-3 last:border-0 ${aqui ? "bg-warn-bg" : ""}`}>
                    <span className="min-w-10 pt-0.5 font-bold tabular-nums text-accent-2">{a.id}</span>
                    <div className="flex flex-col gap-1">
                      <span className="font-semibold">{a.titulo}</span>
                      <span className="flex flex-wrap gap-1.5 text-[0.75rem]">
                        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-bold text-text-2">{a.min} min</span>
                        <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-bold text-text-2">{a.tipo}</span>
                        {a.app ? <span className="rounded-md bg-c-sky/15 px-1.5 py-0.5 font-bold text-c-sky">Precisa do App</span> : <span className="rounded-md bg-surface-2 px-1.5 py-0.5 font-bold text-text-2">Grava já</span>}
                        {a.v === "Nova" ? <span className="rounded-md bg-ok-bg px-1.5 py-0.5 font-bold text-ok">Nova v7</span> : a.v === "Alterada" ? <span className="rounded-md bg-warn-bg px-1.5 py-0.5 font-bold text-warn">Alterada v7</span> : null}
                      </span>
                    </div>
                    <div className="col-start-2 mt-1.5 flex flex-wrap items-center gap-1.5">
                      {bt("gravada", "Gravada", COR.rec)}
                      {bt("editada", "Editada", COR.edit)}
                      {bt("noar", "No ar", COR.live)}
                      <button type="button" onClick={() => void pararAqui(a.k)} className={`h-10 rounded-xl border-[1.5px] px-3 text-[0.8rem] font-semibold ${aqui ? "border-warn bg-warn-bg text-warn" : "border-dashed border-line-2 text-muted"}`}>{aqui ? "Paramos aqui" : "Parei aqui"}</button>
                      {s.por ? <span className="text-[0.75rem] text-muted">por {s.por}</span> : null}
                    </div>
                    <details className="col-start-2 text-[0.88rem] text-text-2">
                      <summary className="flex min-h-9 cursor-pointer list-none items-center text-[0.85rem] font-semibold text-accent-2 [&::-webkit-details-marker]:hidden">Ver objetivo, tarefa e anotações</summary>
                      <p className="my-1"><b>Objetivo:</b> {a.objetivo}</p>
                      <p className="my-1"><b>Tarefa da aluna:</b> {a.tarefa}</p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <input type="date" defaultValue={s.data ?? ""} onBlur={(ev) => void anotar(a, "data", ev.target.value)} aria-label={`Data da gravação de ${a.id}`} className="ain w-[170px]" />
                        <input defaultValue={s.obs ?? ""} onBlur={(ev) => void anotar(a, "obs", ev.target.value)} placeholder="Anotação (ex.: regravar o final)" aria-label={`Anotação de ${a.id}`} className="ain min-w-0 flex-[1_1_200px]" />
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>
          </details>
        );
      })}
    </div>
  );
}
