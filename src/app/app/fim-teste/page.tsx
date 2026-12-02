import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Brand } from "@/components/ui/screen";
import { Icone } from "@/components/ui/icone";
import { requireStudent } from "@/lib/auth/session";
import { dataCurta, situacaoAcesso } from "@/lib/domain/acesso";
import { primeiroNome } from "@/lib/domain/nome";
import { marcaApp } from "@/lib/server/marca";
import { getSetting } from "@/lib/server/settings";
import { diasDeTeste } from "@/lib/server/students";

export const metadata: Metadata = { title: "Seu período acabou" };

/**
 * Dia 8: o teste de 7 dias acabou. O app trava, as aulas continuam abertas (decisão da dona, 2026-12-02).
 * O botão de compra só aparece quando o time colocar o link (Admin → Entrega automática).
 */
export default async function FimTeste() {
  const { student, entitlements, vencido } = await requireStudent();
  if (!vencido) redirect("/app");
  const [marca, link, dias] = await Promise.all([marcaApp(), getSetting<string>("link_pos_teste", ""), diasDeTeste()]);
  const s = situacaoAcesso(entitlements);
  return (
    <main data-screen="FIM-TESTE" className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-[22px] px-5 pb-7 pt-[max(env(safe-area-inset-top),34px)]">
      <div className="flex items-center gap-3">
        <Brand src={marca.icone} />
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-bold">Sistema Dólar Mundial</span>
          <span className="mu text-[0.8125rem]">com {marca.nomeAmanda ?? "Amanda Gomes"}</span>
        </div>
      </div>
      <div className="surge mt-[18px] flex flex-col gap-2.5">
        <span className="grid size-14 place-items-center rounded-2xl bg-sel text-accent-2"><Icone nome="cadeado" tamanho={28} /></span>
        <h1 className="m-0 text-[1.875rem] font-bold leading-[1.15]">{primeiroNome(student.nome)}, seu período de {dias} dias acabou</h1>
        <p className="tx text-base text-muted">
          {s.ate ? `Seu acesso ao app foi até ${dataCurta(s.ate)}. ` : ""}Tudo o que você fez está guardado: nada foi apagado.
        </p>
      </div>
      <div className="flex flex-col gap-2 rounded-2xl border border-ok-line bg-ok-bg p-4 text-ok-text">
        <span className="font-bold">As aulas continuam abertas pra você</span>
        <span className="text-[0.9375rem]">Pode assistir quando quiser, quantas vezes quiser.</span>
      </div>
      <div className="mt-auto flex flex-col gap-2.5">
        {link ? (
          <a href={link} target="_blank" rel="noopener" className="b1 no-underline">Continuar no app</a>
        ) : null}
        <Link href="/app/l01" className={link ? "b2 no-underline" : "b1 no-underline"}>Ver as aulas</Link>
        <Link href="/app/u01" className="b3 no-underline">Meu perfil</Link>
      </div>
    </main>
  );
}
