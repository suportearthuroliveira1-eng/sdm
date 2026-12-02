import type { Metadata } from "next";
import { Brand } from "@/components/ui/screen";
import { EnterButton } from "./enter-button";
import { marcaApp } from "@/lib/server/marca";
import { eq } from "drizzle-orm";
import { verifyAccessToken } from "@/lib/auth/access-link";
import { db, schema } from "@/lib/db";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Seu acesso", robots: { index: false } };

/**
 * Link de acesso (uso único, 72h). O GET só mostra o botão: a prévia do
 * WhatsApp abre o link sozinha e não pode gastar o uso único.
 */
export default async function Acesso({ params }: PageProps<"/acesso/[token]">) {
  const { token } = await params;
  const [marca, v] = await Promise.all([marcaApp(), verifyAccessToken(token, env().ACCESS_LINK_SECRET)]);
  // só mostra o e-mail (não gasta o uso único: quem entra é o botão)
  const aluna = v.ok ? await db().query.students.findFirst({ where: eq(schema.students.id, v.claims.sub), columns: { email: true } }) : null;
  return (
    <main data-screen="ACESSO" className="mx-auto flex min-h-dvh w-full max-w-[430px] flex-col gap-[22px] px-5 pb-7 pt-[max(env(safe-area-inset-top),34px)]">
      <div className="flex items-center gap-3">
        <Brand src={marca.icone} />
        <div className="flex flex-col gap-0.5">
          <span className="text-base font-bold">Sistema Dólar Mundial</span>
          <span className="mu text-[0.8125rem]">com {marca.nomeAmanda ?? "Amanda Gomes"}</span>
        </div>
      </div>
      <div className="mt-[18px] flex flex-col gap-2.5">
        <h1 className="m-0 text-[1.875rem] font-bold leading-[1.15]">Seu acesso chegou</h1>
        <p className="tx text-base text-muted">Toque em entrar e crie a sua senha. Depois é só entrar com este e-mail e a senha.</p>
      </div>
      {aluna ? (
        <div className="flex flex-col gap-0.5 rounded-2xl border border-line bg-surface px-4 py-3.5">
          <span className="text-[0.8125rem] text-muted">Seu e-mail de acesso</span>
          <span className="break-all text-[1.0625rem] font-bold">{aluna.email}</span>
        </div>
      ) : null}
      <div className="mt-auto">
        <EnterButton token={token} />
      </div>
    </main>
  );
}
