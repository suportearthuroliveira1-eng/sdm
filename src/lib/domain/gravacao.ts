import dados from "./aulas-v7.json";

/** Aulas da versão final (v7, do PDF "SDM · Aulas finalizadas"), pra acompanhar a gravação no admin. */
export type AulaV7 = { k: string; id: string; titulo: string; tipo: string; app: boolean; min: number; mod: string; objetivo: string; tarefa: string; v: string };
export type ModV7 = { id: string; nome: string; grupo: string };
export const AULAS_V7 = dados as { mods: ModV7[]; aulas: AulaV7[] };

/** Status de uma aula (setting `gravacao_aulas`). */
export type StatusGravacao = { gravada?: boolean; editada?: boolean; noar?: boolean; data?: string; obs?: string; em?: string; por?: string };
export type Gravacao = { aulas: Record<string, StatusGravacao>; parou: string | null };

export const fase = (s?: StatusGravacao) => (s?.noar ? 3 : s?.editada ? 2 : s?.gravada ? 1 : 0);

/** Marcar uma fase marca as anteriores; desmarcar uma fase desmarca as seguintes. */
export function aplicarMarca(atual: StatusGravacao, campo: "gravada" | "editada" | "noar", on: boolean): StatusGravacao {
  const n: StatusGravacao = { ...atual, [campo]: on };
  if (on && campo === "noar") Object.assign(n, { gravada: true, editada: true });
  if (on && campo === "editada") n.gravada = true;
  if (!on && campo === "gravada") Object.assign(n, { editada: false, noar: false });
  if (!on && campo === "editada") n.noar = false;
  return n;
}
