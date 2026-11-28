"use server";

import { sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { db } from "@/lib/db";
import { AULAS_V7, aplicarMarca, type Gravacao, type StatusGravacao } from "@/lib/domain/gravacao";
import { getSetting } from "@/lib/server/settings";

const KEYS = new Set(AULAS_V7.aulas.map((a) => a.k));
const DESC = "Gravação das aulas v7: o que está gravado, editado e no ar (Admin → Gravação das aulas).";

export async function lerGravacao(): Promise<Gravacao> {
  await requireAdmin(["admin", "conteudo", "suporte"]);
  const v = await getSetting<Partial<Gravacao> | null>("gravacao_aulas", null);
  return { aulas: v?.aulas ?? {}, parou: v?.parou ?? null };
}

/** Grava o status de UMA aula sem apagar o das outras (atômico no banco: duas pessoas marcando ao mesmo tempo não se atropelam). */
async function gravarAula(k: string, s: StatusGravacao) {
  const inicial = JSON.stringify({ aulas: { [k]: s }, parou: null });
  await db().execute(sql`insert into settings (key, value, grupo, descricao, pendente) values ('gravacao_aulas', ${inicial}::jsonb, 'personalizar', ${DESC}, false)
    on conflict (key) do update set value = jsonb_set(coalesce(settings.value, '{}'::jsonb) || jsonb_build_object('aulas', coalesce(settings.value->'aulas', '{}'::jsonb)), array['aulas', ${k}]::text[], ${JSON.stringify(s)}::jsonb, true)`);
}

export async function marcarFase(k: string, campo: "gravada" | "editada" | "noar", on: boolean): Promise<{ ok?: boolean; erro?: string; status?: StatusGravacao }> {
  const admin = await requireAdmin(["admin", "conteudo", "suporte"]);
  if (!KEYS.has(k) || !["gravada", "editada", "noar"].includes(campo)) return { erro: "Aula inválida." };
  const atual = (await lerGravacao()).aulas[k] ?? {};
  const novo = { ...aplicarMarca(atual, campo, Boolean(on)), em: new Date().toISOString(), por: admin.nome || admin.email };
  await gravarAula(k, novo);
  revalidatePath("/admin/gravacao");
  return { ok: true, status: novo };
}

export async function anotarAula(k: string, campo: "data" | "obs", valor: string): Promise<{ ok?: boolean; erro?: string }> {
  const admin = await requireAdmin(["admin", "conteudo", "suporte"]);
  if (!KEYS.has(k) || !["data", "obs"].includes(campo)) return { erro: "Aula inválida." };
  const v = z.string().max(campo === "data" ? 10 : 500).parse(valor ?? "");
  const atual = (await lerGravacao()).aulas[k] ?? {};
  await gravarAula(k, { ...atual, [campo]: v, em: new Date().toISOString(), por: admin.nome || admin.email });
  revalidatePath("/admin/gravacao");
  return { ok: true };
}

export async function marcarParou(k: string | null): Promise<{ ok?: boolean; erro?: string }> {
  await requireAdmin(["admin", "conteudo", "suporte"]);
  if (k !== null && !KEYS.has(k)) return { erro: "Aula inválida." };
  const inicial = JSON.stringify({ aulas: {}, parou: k });
  await db().execute(sql`insert into settings (key, value, grupo, descricao, pendente) values ('gravacao_aulas', ${inicial}::jsonb, 'personalizar', ${DESC}, false)
    on conflict (key) do update set value = coalesce(settings.value, '{}'::jsonb) || jsonb_build_object('parou', ${JSON.stringify(k)}::jsonb)`);
  revalidatePath("/admin/gravacao");
  return { ok: true };
}
