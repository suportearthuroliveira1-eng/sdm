"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth/admin";
import { db, schema } from "@/lib/db";
import { situacaoAcesso } from "@/lib/domain/acesso";
import { emailConfigurado, enviarEmail } from "@/lib/integrations/email";
import { audit } from "@/lib/server/audit";
import { enviarEntrega, montarEmailAcesso } from "@/lib/server/entrega";
import { configOculto, prazoNoOculto } from "@/lib/server/pais-oculto";
import { mudarPrazo } from "@/lib/server/students";
import { env } from "@/lib/env";

export type R = { ok?: boolean; erro?: string; msg?: string } | null;

const DIA = 86_400_000;

/** Produtos da Hubla (conferidos na conta em 2026-12-02). Vão os dois IDs: o novo e o antigo (legacy). */
const HUBLA_SDM = [
  { id: "mlhu5v2dnij51WjpDlJ7", desc: "SDM - Sistema de Dólar Mundial" },
  { id: "RopUny9PbBQmseoyFB0t", desc: "SDM - Sistema de Dólar Mundial (ID antigo)" },
];
const HUBLA_OCULTO = ["zwJIE8eZNHDDBSoLpoxi", "trOuDr0YSMUzU47jXlDQ", "mV2bHZQSK3IFiXROW3in", "oWCIF9EqDoWiWL3JaW85"];

async function salvarSetting(key: string, value: unknown, descricao: string) {
  await db()
    .insert(schema.settings)
    .values({ key, value: value as object, grupo: "acesso", descricao, pendente: false })
    .onConflictDoUpdate({ target: schema.settings.key, set: { value: value as object, pendente: false } });
}

function atualizar() {
  revalidatePath("/admin", "layout");
  revalidatePath("/app", "layout");
}

/**
 * Liga a entrega automática: a Hubla passa a criar o acesso (7 dias) e mandar o e-mail,
 * e o cadastro aberto fecha (só entra quem comprou). Pausar faz o contrário.
 */
export async function ativarEntrega(on: boolean): Promise<R> {
  const admin = await requireAdmin(["admin"]);
  if (on && !(await emailConfigurado())) return { erro: "Falta a chave do Resend em Chaves." };
  await salvarSetting("auth_hubla_webhook", on, "Processar as vendas da Hubla (Admin → Entrega automática).");
  await salvarSetting("cadastro_aberto", !on, "Qualquer pessoa pode criar conta.");
  await audit(admin.id, on ? "entrega.ativar" : "entrega.pausar", { tipo: "setting", id: "auth_hubla_webhook" });
  atualizar();
  return { ok: true, msg: on ? "Entrega automática ligada. As próximas compras recebem o acesso no e-mail." : "Entrega pausada. Os avisos da Hubla ficam guardados sem liberar." };
}

/** Liga os produtos da Hubla: SDM no mapa de acessos e os do País Oculto na venda do País Oculto. */
export async function conectarProdutosHubla(): Promise<R> {
  const admin = await requireAdmin(["admin"]);
  for (const p of HUBLA_SDM) {
    await db()
      .insert(schema.hublaProductMap)
      .values({ provider: "hubla", externalProductId: p.id, produto: "sdm", descricao: p.desc, ativo: true })
      .onConflictDoUpdate({ target: [schema.hublaProductMap.provider, schema.hublaProductMap.externalProductId], set: { produto: "sdm", ativo: true } });
  }
  const cfg = await configOculto();
  const venda = { ...cfg.venda, hublaProdutos: [...new Set([...cfg.venda.hublaProdutos, ...HUBLA_OCULTO])] };
  await salvarSetting("pais_oculto", { ...cfg, venda }, "País Oculto: quem tem acesso, países, convite e venda (Admin → País Oculto).");
  await audit(admin.id, "entrega.produtos", { tipo: "setting", id: "hubla_product_map" });
  atualizar();
  return { ok: true, msg: "Produtos conectados: SDM e os dois do País Oculto." };
}

const opcoesSchema = z.object({
  dias: z.coerce.number().int().min(1).max(365),
  link: z.union([z.literal(""), z.string().trim().url().max(500).refine((u) => u.startsWith("https://"), "use um link https")]),
  remetente: z.string().trim().min(3).max(120).regex(/<[^@\s]+@[^>\s]+>$|^[^@\s]+@[^\s]+$/, "formato: Nome <email@dominio>"),
});

export async function salvarOpcoesEntrega(_p: R, form: FormData): Promise<R> {
  const admin = await requireAdmin(["admin"]);
  const r = opcoesSchema.safeParse({ dias: form.get("dias"), link: String(form.get("link") ?? "").trim(), remetente: form.get("remetente") });
  if (!r.success) return { erro: r.error.issues[0]?.message ?? "Confira os campos." };
  await salvarSetting("trial_dias", r.data.dias, "Dias de acesso de quem compra (Admin → Entrega automática).");
  await salvarSetting("link_pos_teste", r.data.link, "Link do botão quando o acesso de teste acaba (vazio = sem botão).");
  await salvarSetting("email_remetente", r.data.remetente, "Remetente dos e-mails de acesso (domínio verificado no Resend).");
  await audit(admin.id, "entrega.opcoes", { tipo: "setting", id: "trial_dias" }, r.data);
  atualizar();
  return { ok: true, msg: "Salvo." };
}

/** Manda o e-mail de exemplo pro próprio admin (o botão abre a tela de entrar, não libera nada). */
export async function emailDeTeste(): Promise<R> {
  const admin = await requireAdmin(["admin", "suporte"]);
  if (!(await emailConfigurado())) return { erro: "Falta a chave do Resend em Chaves." };
  const m = await montarEmailAcesso({ nome: "Aluna de teste", email: admin.email, link: `${env().APP_URL}/app/a01`, primeiraVez: true, compra: "sdm", ate: new Date(Date.now() + 7 * DIA) });
  const r = await enviarEmail({ para: admin.email, assunto: `[Teste] ${m.assunto}`, html: m.html, texto: m.texto });
  return r.ok ? { ok: true, msg: `Enviado pra ${admin.email}. Confira a caixa de entrada (e o spam).` } : { erro: r.erro ?? "Não foi." };
}

const idSchema = z.string().uuid();

/** Mais N dias de app (e de País Oculto, se ela tem prazo lá). Conta a partir do fim atual, ou de hoje se já venceu. */
export async function maisDiasAction(studentId: string, dias = 7): Promise<R> {
  const admin = await requireAdmin(["admin", "suporte"]);
  const id = idSchema.parse(studentId);
  const ents = await db().query.entitlements.findMany({ where: eq(schema.entitlements.studentId, id) });
  const s = situacaoAcesso(ents);
  if (!s.ativo && !s.vencido) return { erro: "Ela não tem o SDM liberado. Libere o acesso primeiro." };
  if (!s.ate) return { ok: true, msg: "Ela já está sem prazo." };
  const base = Math.max(Date.now(), s.ate.getTime());
  const novo = new Date(base + dias * DIA);
  await mudarPrazo(id, "sdm", novo);
  const cfg = await configOculto();
  const ateOc = cfg.ate?.[id.toLowerCase()];
  if (ateOc) await prazoNoOculto(id, new Date(Math.max(Date.now(), new Date(ateOc).getTime()) + dias * DIA));
  await audit(admin.id, "aluna.prazo", { tipo: "student", id }, { dias, ate: novo.toISOString() });
  revalidatePath(`/admin/alunas/${id}`);
  return { ok: true, msg: `Mais ${dias} dias.` };
}

/** Tira o prazo: app (e País Oculto, se tinha prazo) liberados sem fim. */
export async function semPrazoAction(studentId: string): Promise<R> {
  const admin = await requireAdmin(["admin"]);
  const id = idSchema.parse(studentId);
  const sdm = await db().query.entitlements.findFirst({ where: and(eq(schema.entitlements.studentId, id), eq(schema.entitlements.produto, "sdm"), eq(schema.entitlements.status, "active")) });
  if (!sdm) return { erro: "Ela não tem o SDM liberado. Libere o acesso primeiro." };
  await mudarPrazo(id, "sdm", null);
  const cfg = await configOculto();
  if (cfg.ate?.[id.toLowerCase()]) await prazoNoOculto(id, null);
  await audit(admin.id, "aluna.sem_prazo", { tipo: "student", id });
  revalidatePath(`/admin/alunas/${id}`);
  return { ok: true, msg: "Liberada sem prazo." };
}

/** Reenvia o e-mail com o botão de acesso (uso único; o anterior deixa de valer). */
export async function reenviarAcessoAction(studentId: string): Promise<R> {
  const admin = await requireAdmin(["admin", "suporte"]);
  const id = idSchema.parse(studentId);
  const ents = await db().query.entitlements.findMany({ where: eq(schema.entitlements.studentId, id) });
  const r = await enviarEntrega({ studentId: id, compra: "reenvio", ate: situacaoAcesso(ents).ate, forcar: true });
  await audit(admin.id, "aluna.reenviar_acesso", { tipo: "student", id }, { ok: r.ok });
  revalidatePath(`/admin/alunas/${id}`);
  return r.ok ? { ok: true, msg: "E-mail enviado." } : { erro: r.detalhe };
}
