import "server-only";
import { eq, sql } from "drizzle-orm";
import { ACCESS_LINK_HOURS } from "@/lib/auth/access-link";
import { db, schema } from "@/lib/db";
import { emailAcesso, type TipoCompra } from "@/lib/email/acesso";
import { env } from "@/lib/env";
import { emailConfigurado, enviarEmail } from "@/lib/integrations/email";
import { errMsg, log } from "./log";
import { marcaApp } from "./marca";
import { getSetting } from "./settings";
import { diasDeTeste, issueAccessLink } from "./students";

export type Entrega = {
  em: string;
  studentId: string;
  code: string;
  email: string;
  compra: TipoCompra | "reenvio";
  ok: boolean;
  detalhe: string;
};

const MAX_LOG = 40;

/** Guarda as últimas entregas (Admin → Entrega automática). Atômico: compras ao mesmo tempo não se apagam. */
async function registrar(e: Entrega) {
  const novo = JSON.stringify([e]);
  await db().execute(sql`insert into settings (key, value, grupo, descricao, pendente) values ('entregas_recentes', ${novo}::jsonb, 'acesso', 'Últimas entregas de acesso por e-mail (Admin → Entrega automática).', false)
    on conflict (key) do update set value = (
      select coalesce(jsonb_agg(x order by i), '[]'::jsonb) from jsonb_array_elements(${novo}::jsonb || coalesce(settings.value, '[]'::jsonb)) with ordinality as t(x, i) where i <= ${MAX_LOG}
    )`);
}

export async function entregasRecentes(): Promise<Entrega[]> {
  const v = await getSetting<unknown>("entregas_recentes", []);
  return Array.isArray(v) ? (v as Entrega[]) : [];
}

/** A Hubla manda mais de um aviso por compra (pagamento + membro): não manda o e-mail duas vezes. */
async function jaEnviouAgora(studentId: string, compra: string) {
  const limite = Date.now() - 10 * 60_000;
  return (await entregasRecentes()).some((e) => e.studentId === studentId && e.compra === compra && e.ok && new Date(e.em).getTime() > limite);
}

export async function montarEmailAcesso(a: { nome: string; email: string; link: string; primeiraVez: boolean; compra: TipoCompra; ate: Date | null }) {
  const [marca, dias, horas] = await Promise.all([marcaApp(), diasDeTeste(), getSetting<number>("access_link_hours", ACCESS_LINK_HOURS)]);
  const appUrl = env().APP_URL;
  return emailAcesso({ ...a, dias, horasLink: horas, appUrl, icone: marca.icone ?? "/icons/icon-192.png", nomeAmanda: marca.nomeAmanda });
}

/**
 * Manda o acesso por e-mail. Quem ainda não entrou no app recebe o botão de uso único que abre o app
 * logada e pede pra criar a senha. Quem já usa recebe o aviso de liberação com o botão de entrar.
 * Sempre pro e-mail cadastrado (o da compra), nunca pra um digitado.
 */
export async function enviarEntrega(a: { studentId: string; compra: TipoCompra | "reenvio"; ate: Date | null; forcar?: boolean }): Promise<{ ok: boolean; detalhe: string }> {
  const student = await db().query.students.findFirst({ where: eq(schema.students.id, a.studentId) });
  if (!student) return { ok: false, detalhe: "aluna não encontrada" };
  if (!(await emailConfigurado())) {
    const r = { ok: false, detalhe: "e-mail não configurado (Admin → Chaves → Resend)" };
    await registrar({ em: new Date().toISOString(), studentId: student.id, code: student.code, email: student.email, compra: a.compra, ...r });
    return r;
  }
  if (!a.forcar && a.compra !== "reenvio" && (await jaEnviouAgora(student.id, a.compra))) return { ok: true, detalhe: "já enviado há pouco" };

  const appUrl = env().APP_URL;
  // reenvio ("Não recebi meu acesso" / admin): sempre o botão de uso único, que também serve de "esqueci a senha"
  const primeiraVez = a.compra === "reenvio" || !student.ultimoAcesso;
  let r: { ok: boolean; detalhe: string };
  try {
    const link = primeiraVez ? (await issueAccessLink(student.id)).url : `${appUrl}${a.compra === "oculto" ? "/app/oculto" : "/app"}`;
    const m = await montarEmailAcesso({ nome: student.nome, email: student.email, link, primeiraVez, compra: a.compra === "reenvio" ? "sdm" : a.compra, ate: a.ate });
    const envio = await enviarEmail({ para: student.email, assunto: m.assunto, html: m.html, texto: m.texto });
    r = envio.ok ? { ok: true, detalhe: primeiraVez ? "e-mail com o botão de acesso enviado" : "aviso de liberação enviado" } : { ok: false, detalhe: envio.erro ?? "falhou" };
  } catch (e) {
    log("error", "entrega por e-mail falhou", { student: student.code, err: errMsg(e) });
    r = { ok: false, detalhe: "erro ao montar o e-mail" };
  }
  await registrar({ em: new Date().toISOString(), studentId: student.id, code: student.code, email: student.email, compra: a.compra, ...r });
  return r;
}
