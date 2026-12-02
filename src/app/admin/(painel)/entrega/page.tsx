import { and, eq } from "drizzle-orm";
import Link from "next/link";
import { AdminHead } from "../head";
import { requireAdmin } from "@/lib/auth/admin";
import { db, schema } from "@/lib/db";
import { env } from "@/lib/env";
import { REMETENTE_PADRAO } from "@/lib/integrations/email";
import { entregasRecentes, montarEmailAcesso } from "@/lib/server/entrega";
import { configOculto } from "@/lib/server/pais-oculto";
import { statusSegredo } from "@/lib/server/segredos";
import { getFlag, getSetting } from "@/lib/server/settings";
import { diasDeTeste } from "@/lib/server/students";
import { fimDoTeste } from "@/lib/domain/acesso";
import { CopyButton } from "@/components/pasta/copy-button";
import { AtivarEntrega, BotaoAcao, OpcoesEntrega } from "./forms";

export const metadata = { title: "Entrega automática" };

/**
 * Entrega automática (pedido do Fellipe, 2026-12-02): compra na Hubla → conta criada, 7 dias de app
 * (e de País Oculto, se for essa a compra) e o e-mail com o botão de acesso. Uma tela só, com o que falta.
 */
export default async function Entrega() {
  await requireAdmin(["admin"]);
  const [resend, token, ligado, cadastro, sdmMap, oculto, dias, link, remetente, entregas] = await Promise.all([
    statusSegredo("RESEND_API_KEY"),
    statusSegredo("HUBLA_WEBHOOK_TOKEN"),
    getFlag("auth_hubla_webhook"),
    getSetting<boolean>("cadastro_aberto", true),
    db().select().from(schema.hublaProductMap).where(and(eq(schema.hublaProductMap.produto, "sdm"), eq(schema.hublaProductMap.ativo, true))),
    configOculto(),
    diasDeTeste(),
    getSetting<string>("link_pos_teste", ""),
    getSetting<string | null>("email_remetente", null),
    entregasRecentes(),
  ]);
  const url = `${env().APP_URL}/api/webhooks/hubla`;
  const temToken = Boolean(token.origem || env().HUBLA_WEBHOOK_SECRET);
  const exemplo = await montarEmailAcesso({ nome: "Maria Souza", email: "maria@email.com", link: `${env().APP_URL}/app/a01`, primeiraVez: true, compra: "sdm", ate: fimDoTeste(new Date(), dias) });
  const produtosOk = sdmMap.length > 0 && oculto.venda.hublaProdutos.length > 0;

  const passos: { ok: boolean; t: string; extra?: React.ReactNode }[] = [
    { ok: Boolean(resend.origem), t: "Chave do Resend (o serviço que manda o e-mail) salva em Chaves.", extra: resend.origem ? null : <Link href="/admin/chaves" className="text-sm">Abrir Chaves e colar a chave (começa com re_)</Link> },
    {
      ok: temToken,
      t: "Na Hubla: Integrações → Webhook → criar regra com este endereço, marcando Pagamento da fatura realizado, Fatura reembolsada, Status da fatura atualizada, Acesso concedido e Acesso removido. Depois copie o \"Hubla Webhook Token\" e cole em Chaves.",
      extra: (
        <span className="flex flex-wrap items-center gap-2">
          <code className="break-all rounded bg-bg px-2 py-1 text-xs">{url}</code>
          <CopyButton text={url} label="Copiar endereço" />
          {temToken ? null : <Link href="/admin/chaves" className="text-sm">Abrir Chaves</Link>}
        </span>
      ),
    },
    {
      ok: produtosOk,
      t: produtosOk ? `Produtos conectados: SDM (${sdmMap.length} ID${sdmMap.length > 1 ? "s" : ""}) e País Oculto (${oculto.venda.hublaProdutos.length} ID${oculto.venda.hublaProdutos.length > 1 ? "s" : ""}).` : "Conectar os produtos da Hubla: SDM libera o app; \"Países Ocultos feito pelo time\" e \"Combinação pronta\" liberam o País Oculto.",
      extra: produtosOk ? null : <BotaoAcao acao="produtos" rotulo="Conectar os produtos" />,
    },
  ];
  const pronto = passos.every((p) => p.ok);
  const fmt = (iso: string) => new Date(iso).toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });

  return (
    <section className="flex max-w-4xl flex-col gap-5">
      <AdminHead id="ENTREGA" t="Entrega automática" d="Comprou na Hubla → acesso de 7 dias e e-mail pra entrar" />

      <div className="acd flex flex-col gap-2 text-sm">
        <h2 className="m-0 text-lg font-semibold">Como funciona</h2>
        <ol className="m-0 flex flex-col gap-1.5 pl-5 text-text-2">
          <li>Ela compra o SDM ou o País Oculto na Hubla.</li>
          <li>Em segundos chega um e-mail no endereço da compra com o botão <b className="text-text">Criar minha senha e entrar</b>.</li>
          <li>Ela cria a senha e entra. O app fica liberado por <b className="text-text">{dias} dias</b> (o País Oculto também, se foi essa a compra).</li>
          <li>No dia seguinte ao fim, o app trava com o aviso &quot;Seu período acabou&quot;. As aulas continuam abertas.</li>
          <li>Reembolso ou chargeback: o acesso sai na hora.</li>
        </ol>
        <p className="m-0 text-muted">Só vale pras compras feitas depois de ligar. Quem comprou antes não recebe nada.</p>
      </div>

      <div className="acd flex flex-col gap-3">
        <h2 className="m-0 text-lg font-semibold">O que precisa estar pronto</h2>
        <ol className="m-0 flex list-none flex-col gap-2 p-0">
          {passos.map((p, i) => (
            <li key={i} className="flex gap-3 rounded-xl bg-surface-2 p-3">
              <span className={`grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold ${p.ok ? "bg-ok text-accent-ink" : "border border-warn text-warn"}`}>{p.ok ? "✓" : i + 1}</span>
              <div className="flex flex-col gap-1.5 text-sm"><span>{p.t}</span>{p.extra}</div>
            </li>
          ))}
        </ol>
        <AtivarEntrega ligado={ligado} pronto={pronto} cadastroAberto={cadastro} />
      </div>

      <div className="acd flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="m-0 text-lg font-semibold">O e-mail que ela recebe</h2>
          {resend.origem ? <BotaoAcao acao="teste" rotulo="Mandar um de teste pra mim" /> : null}
        </div>
        <p className="m-0 text-sm text-muted">Assunto: <b className="text-text">{exemplo.assunto}</b> · De: {remetente || REMETENTE_PADRAO}</p>
        <iframe title="Prévia do e-mail" srcDoc={exemplo.html} sandbox="" className="h-[760px] w-full rounded-xl border border-line bg-[#0E0C13]" />
      </div>

      <OpcoesEntrega dias={dias} link={link} remetente={remetente || REMETENTE_PADRAO} />

      <div className="acd flex flex-col gap-3">
        <h2 className="m-0 text-lg font-semibold">Últimas entregas</h2>
        {entregas.length === 0 ? (
          <p className="m-0 text-sm text-muted">Nenhuma ainda. Cada compra aparece aqui com &quot;enviado&quot; ou o motivo de não ter ido.</p>
        ) : (
          <ul className="m-0 flex list-none flex-col gap-2 p-0 text-sm">
            {entregas.map((e, i) => (
              <li key={`${e.em}-${i}`} className="flex flex-wrap items-center justify-between gap-2 border-b border-line/60 pb-2 last:border-0">
                <span className="flex flex-col">
                  <Link href={`/admin/alunas/${e.studentId}`} className="font-semibold">{e.email}</Link>
                  <span className="text-xs text-muted">{fmt(e.em)} · {e.code} · {e.compra === "oculto" ? "País Oculto" : e.compra === "reenvio" ? "reenvio" : "SDM"}</span>
                </span>
                <span className={e.ok ? "text-ok" : "text-danger"}>{e.ok ? "enviado" : e.detalhe}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
