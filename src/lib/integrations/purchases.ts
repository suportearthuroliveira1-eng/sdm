import "server-only";
import { and, eq } from "drizzle-orm";
import { db, schema } from "@/lib/db";
import { statusForKind } from "@/lib/domain/entitlements";
import { getFlag } from "@/lib/server/settings";
import { concederComPrazo, createStudent, diasDeTeste, findStudentByEmail, issueAccessLink, upsertEntitlements } from "@/lib/server/students";
import { fimDoTeste } from "@/lib/domain/acesso";
import { enviarEntrega } from "@/lib/server/entrega";
import { errMsg, log } from "@/lib/server/log";
import { hotmartWebhook } from "./webhooks/hotmart";
import { hublaWebhook } from "./webhooks/hubla";
import type { PurchaseEvent, PurchaseWebhook } from "./webhooks/types";
import { whatsappSender } from "./whatsapp";
import { adicionarAoOculto, configOculto, prazoNoOculto, tirarDoOculto } from "@/lib/server/pais-oculto";

export const WEBHOOKS: Record<"hubla" | "hotmart", PurchaseWebhook> = { hubla: hublaWebhook, hotmart: hotmartWebhook };

export type ProcessResult = { status: "processado" | "ignorado" | "flag_desligada" | "erro"; detalhe?: string };

/** Aplica um evento normalizado: compra libera, reembolso/chargeback/cancelamento revogam. */
export async function applyPurchase(ev: PurchaseEvent): Promise<ProcessResult> {
  const status = statusForKind(ev.kind);
  if (!status) return { status: "ignorado", detalhe: `tipo ${ev.tipo} sem ação` };
  if (!ev.email) return { status: "erro", detalhe: "evento sem e-mail" };
  if (!ev.externalProductId) return { status: "erro", detalhe: "evento sem produto" };

  // produto do País Oculto (Admin → País Oculto → Venda): libera a área secreta, sem mexer nos outros acessos
  const oculto = await configOculto();
  if (oculto.venda.hublaProdutos.includes(ev.externalProductId)) return aplicarOculto(ev, status);

  const map = await db().query.hublaProductMap.findFirst({
    where: and(
      eq(schema.hublaProductMap.provider, ev.provider),
      eq(schema.hublaProductMap.externalProductId, ev.externalProductId),
      eq(schema.hublaProductMap.ativo, true),
    ),
  });
  if (!map) return { status: "erro", detalhe: `produto ${ev.externalProductId} não está no mapa (AD08)` };

  if (status === "active") {
    const { student } = await createStudent({
      nome: ev.nome ?? ev.email.split("@")[0]!,
      email: ev.email,
      whatsapp: ev.whatsapp ?? undefined,
      pais: undefined,
      acessos: [],
    });
    let ate: Date | null = null;
    if (map.produto === "sdm") {
      // compra do SDM = acesso de teste de N dias (Admin → Entrega automática); nunca encurta quem já tem mais
      ate = await concederComPrazo(student.id, "sdm", ev.provider, fimDoTeste(new Date(), await diasDeTeste()), ev.transactionId ?? undefined);
    } else {
      await upsertEntitlements(student.id, [map.produto], ev.provider, "active", ev.transactionId ?? undefined);
    }
    const r = await enviarEntrega({ studentId: student.id, compra: "sdm", ate });
    if (map.produto === "sdm" && student.whatsapp && (await getFlag("whatsapp_auto_send"))) {
      const link = await issueAccessLink(student.id);
      await whatsappSender().send({ to: student.whatsapp, text: link.message });
    }
    return { status: "processado", detalhe: `${student.code} +${map.produto}${ate ? ` até ${ate.toISOString().slice(0, 10)}` : ""} · ${r.detalhe}` };
  }

  const student = await findStudentByEmail(ev.email);
  if (!student) return { status: "ignorado", detalhe: "aluna não existe" };
  await upsertEntitlements(student.id, [map.produto], ev.provider, status, ev.transactionId ?? undefined);
  return { status: "processado", detalhe: `${student.code} ${map.produto}=${status}` };
}

/**
 * Compra do País Oculto: funciona igual ao SDM (decisão da dona, 2026-12-02): N dias de app
 * e de País Oculto, e-mail de acesso. Reembolso ou chargeback tira os dois (o app só se veio dessa compra).
 */
async function aplicarOculto(ev: PurchaseEvent, status: NonNullable<ReturnType<typeof statusForKind>>): Promise<ProcessResult> {
  if (status === "active") {
    const { student } = await createStudent({ nome: ev.nome ?? ev.email!.split("@")[0]!, email: ev.email!, whatsapp: ev.whatsapp ?? undefined, pais: undefined, acessos: [] });
    const fim = fimDoTeste(new Date(), await diasDeTeste());
    const ate = await concederComPrazo(student.id, "sdm", ev.provider, fim, "pais-oculto");
    const cfg = await configOculto();
    const jaSemPrazo = cfg.alunas.some((a) => a.toLowerCase() === student.id.toLowerCase()) && !cfg.ate?.[student.id.toLowerCase()];
    await adicionarAoOculto([student.id]);
    if (!jaSemPrazo) {
      const atual = cfg.ate?.[student.id.toLowerCase()];
      await prazoNoOculto(student.id, atual && new Date(atual) > fim ? new Date(atual) : fim);
    }
    const r = await enviarEntrega({ studentId: student.id, compra: "oculto", ate: jaSemPrazo ? ate : fim });
    return { status: "processado", detalhe: `${student.code} +país oculto até ${fim.toISOString().slice(0, 10)} · ${r.detalhe}` };
  }
  const student = await findStudentByEmail(ev.email!);
  if (!student) return { status: "ignorado", detalhe: "aluna não existe" };
  await tirarDoOculto(student.id);
  // se o acesso ao app veio só dessa compra, sai junto
  const sdm = await db().query.entitlements.findFirst({ where: and(eq(schema.entitlements.studentId, student.id), eq(schema.entitlements.produto, "sdm")) });
  if (sdm?.externalRef === "pais-oculto") await upsertEntitlements(student.id, ["sdm"], ev.provider, status, "pais-oculto");
  return { status: "processado", detalhe: `${student.code} país oculto=${status}` };
}

/** Reprocessa um evento já salvo em `events` (AD08). */
export async function processStoredEvent(id: string): Promise<ProcessResult> {
  const row = await db().query.events.findFirst({ where: eq(schema.events.id, id) });
  if (!row) return { status: "erro", detalhe: "evento não encontrado" };
  const hook = WEBHOOKS[row.fonte as "hubla" | "hotmart"];
  if (!hook) return { status: "erro", detalhe: "fonte desconhecida" };
  if (!(await getFlag(hook.flag))) return { status: "flag_desligada" };
  const ev = hook.parse(row.payload, new Headers());
  let result: ProcessResult;
  try {
    result = ev ? await applyPurchase(ev) : { status: "erro", detalhe: "payload não reconhecido" };
  } catch (e) {
    result = { status: "erro", detalhe: errMsg(e) };
  }
  await db()
    .update(schema.events)
    .set({
      processado: result.status === "processado" || result.status === "ignorado",
      erro: result.status === "erro" ? (result.detalhe ?? "erro") : null,
      tentativas: row.tentativas + 1,
      processadoEm: new Date(),
    })
    .where(eq(schema.events.id, id));
  log(result.status === "erro" ? "error" : "info", "evento de compra", { evt: row.code, fonte: row.fonte, ...result });
  return result;
}
