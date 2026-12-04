"use client";

import { useRouter } from "next/navigation";
import { useActionState, useTransition } from "react";
import { toast } from "@/components/ux/toaster";
import { ativarEntrega, conectarProdutosHubla, emailDeTeste, salvarOpcoesEntrega, type R } from "@/lib/actions/admin-entrega";

/** O botão grande: liga/pausa a entrega (e fecha/abre o cadastro junto). */
export function AtivarEntrega({ ligado, pronto, cadastroAberto }: { ligado: boolean; pronto: boolean; cadastroAberto: boolean }) {
  const router = useRouter();
  const [pend, start] = useTransition();
  const mudar = (on: boolean) =>
    start(async () => {
      const r = await ativarEntrega(on).catch(() => ({ erro: "Sem conexão." }) as R);
      if (r?.ok) {
        toast(r.msg ?? "Pronto");
        router.refresh();
      } else toast(r?.erro ?? "Não foi.");
    });
  return (
    <div className={`flex flex-col gap-2 rounded-2xl border p-4 ${ligado ? "border-ok-line bg-ok-bg" : "border-line bg-surface-2"}`}>
      <span className={`text-base font-bold ${ligado ? "text-ok-text" : ""}`}>{ligado ? "Ligada: as compras novas recebem o acesso sozinhas" : "Desligada: as compras ficam guardadas, sem liberar nem mandar e-mail"}</span>
      <span className="text-sm text-muted">
        {ligado
          ? cadastroAberto ? "Atenção: o cadastro aberto está ligado (qualquer pessoa cria conta sem comprar)." : "Cadastro fechado: só entra quem comprou."
          : "Ao ligar, o cadastro aberto fecha: só entra no app quem comprou."}
      </span>
      {ligado ? (
        <div className="flex flex-wrap gap-2">
          {cadastroAberto ? <button type="button" className="ab1" disabled={pend} onClick={() => mudar(true)}>{pend ? "Fechando..." : "Fechar o cadastro (só entra quem comprou)"}</button> : null}
          <button type="button" className="ab2" disabled={pend} onClick={() => mudar(false)}>{pend ? "Pausando..." : "Pausar a entrega"}</button>
        </div>
      ) : (
        <button type="button" className="ab1 self-start" disabled={pend || !pronto} onClick={() => mudar(true)}>{pend ? "Ligando..." : "Ligar a entrega automática"}</button>
      )}
      {!ligado && !pronto ? <span className="text-sm text-warn">Termine os passos acima pra poder ligar.</span> : null}
    </div>
  );
}

export function BotaoAcao({ acao, rotulo }: { acao: "produtos" | "teste"; rotulo: string }) {
  const router = useRouter();
  const [pend, start] = useTransition();
  return (
    <button
      type="button"
      className="ab2 self-start"
      disabled={pend}
      onClick={() =>
        start(async () => {
          const r = await (acao === "produtos" ? conectarProdutosHubla() : emailDeTeste()).catch(() => ({ erro: "Sem conexão." }) as R);
          toast(r?.ok ? (r.msg ?? "Pronto") : (r?.erro ?? "Não foi."));
          if (r?.ok) router.refresh();
        })
      }
    >
      {pend ? "Um momento..." : rotulo}
    </button>
  );
}

export function OpcoesEntrega({ dias, link, remetente }: { dias: number; link: string; remetente: string }) {
  const [st, action, pend] = useActionState(salvarOpcoesEntrega, null);
  return (
    <form action={action} className="acd flex flex-col gap-3">
      <h2 className="m-0 text-lg font-semibold">Ajustes</h2>
      <div className="grid gap-3 sm:grid-cols-[160px_1fr]">
        <div>
          <label htmlFor="e-dias" className="lb mb-1.5 block text-muted">Dias de acesso</label>
          <input id="e-dias" name="dias" type="number" min={1} max={365} defaultValue={dias} required className="ain" />
        </div>
        <div>
          <label htmlFor="e-link" className="lb mb-1.5 block text-muted">Link do botão quando acaba (opcional)</label>
          <input id="e-link" name="link" type="url" inputMode="url" defaultValue={link} placeholder="vazio: a tela mostra só as aulas" className="ain" />
        </div>
      </div>
      <div>
        <label htmlFor="e-rem" className="lb mb-1.5 block text-muted">Quem envia</label>
        <input id="e-rem" name="remetente" defaultValue={remetente} required className="ain" />
        <span className="mt-1 block text-xs text-muted">O e-mail precisa ser do domínio verificado no Resend (sistemadolarmundial.com).</span>
      </div>
      {st?.erro ? <span role="alert" className="text-sm text-danger">{st.erro}</span> : null}
      {st?.ok ? <span role="status" className="text-sm text-ok">{st.msg}</span> : null}
      <button className="ab1 self-start" disabled={pend}>{pend ? "Salvando..." : "Salvar ajustes"}</button>
    </form>
  );
}
