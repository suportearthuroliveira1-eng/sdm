"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "@/components/ux/toaster";
import { maisDiasAction, reenviarAcessoAction, semPrazoAction, type R } from "@/lib/actions/admin-entrega";

/** Prazo do acesso (compra = 7 dias): ver até quando, dar mais 7 dias, tirar o prazo e reenviar o e-mail. */
export function PrazoAcesso({ studentId, texto, tom, podeSemPrazo, temSdm, emailOk }: { studentId: string; texto: string; tom: "ok" | "warn" | "danger" | "muted"; podeSemPrazo: boolean; temSdm: boolean; emailOk: boolean }) {
  const router = useRouter();
  const [pend, start] = useTransition();
  const rodar = (f: () => Promise<R>) =>
    start(async () => {
      const r = await f().catch(() => ({ erro: "Sem conexão." }) as R);
      toast(r?.ok ? (r.msg ?? "Pronto") : (r?.erro ?? "Não foi."));
      if (r?.ok) router.refresh();
    });
  const cor = { ok: "text-ok", warn: "text-warn", danger: "text-danger", muted: "text-muted" }[tom];
  return (
    <div className="acd gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="m-0 font-semibold">Prazo do acesso</h2>
        <p className={`m-0 text-sm font-semibold ${cor}`}>{texto}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {temSdm ? <button type="button" className="ab2" disabled={pend} onClick={() => rodar(() => maisDiasAction(studentId, 7))}>+7 dias</button> : null}
        {temSdm && podeSemPrazo ? <button type="button" className="ab2" disabled={pend} onClick={() => rodar(() => semPrazoAction(studentId))}>Liberar sem prazo</button> : null}
        {temSdm && emailOk ? <button type="button" className="ab2" disabled={pend} onClick={() => rodar(() => reenviarAcessoAction(studentId))}>Reenviar e-mail de acesso</button> : null}
      </div>
    </div>
  );
}
