"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { marcarAula } from "@/lib/actions/aulas";

/** Fim da aula: um botão principal ("Terminei esta aula") e, depois, "Próxima aula". */
export function AulaAcoes({ id, vista, prox }: { id: string; vista: boolean; prox: { id: string; titulo: string } | null }) {
  const [pending, start] = useTransition();
  const [ok, setOk] = useState(vista);
  if (ok)
    return (
      <div className="flex flex-col gap-2 lg:max-w-md">
        <span className="good text-center font-bold">Aula concluída</span>
        {prox ? <Link href={`/app/l02/${encodeURIComponent(prox.id)}`} className="b1 no-underline">Próxima aula: {prox.titulo}</Link> : <Link href="/app/l01" className="b1 no-underline">Voltar pras aulas</Link>}
      </div>
    );
  return (
    <button type="button" className="b1 lg:max-w-md" disabled={pending} onClick={() => start(async () => { const r = await marcarAula(id, "vista"); if (r.ok) setOk(true); })}>
      {pending ? "Salvando..." : "Terminei esta aula"}
    </button>
  );
}

/** Caixinha "já fiz a tarefa" dentro do bloco da tarefa. */
export function TarefaFeita({ id, feita }: { id: string; feita: boolean }) {
  const [pending, start] = useTransition();
  const [ok, setOk] = useState(feita);
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-2.5 text-[0.95rem] font-semibold">
      <input type="checkbox" className="size-5 accent-[var(--accent)]" checked={ok} disabled={pending || ok} onChange={() => start(async () => { const r = await marcarAula(id, "feita"); if (r.ok) setOk(true); })} />
      {ok ? "Tarefa feita" : "Já fiz a tarefa"}
    </label>
  );
}
