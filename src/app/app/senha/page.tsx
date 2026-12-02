import type { Metadata } from "next";
import { Screen } from "@/components/ui/screen";
import { getAuthUser } from "@/lib/auth/session";
import { redirect } from "next/navigation";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Sua senha" };

/** Criar ou trocar a senha (logada). Quem entra pelo link de acesso cai aqui na 1ª vez. */
export default async function Senha({ searchParams }: PageProps<"/app/senha">) {
  const user = await getAuthUser();
  if (!user) redirect("/app/a01");
  const sp = await searchParams;
  const primeiro = sp.primeiro === "1" || user.trocarSenha;
  const to = typeof sp.to === "string" && sp.to.startsWith("/admin") ? "/admin" : "/app";
  return (
    <Screen id="SENHA" head={{ k: "Acesso", t: primeiro ? "Crie sua senha" : "Trocar senha" }} back={to}>
      <p className="tx">
        {user.trocarSenha
          ? "Você entrou com a senha provisória. Crie agora a sua senha definitiva: é com ela que você vai entrar das próximas vezes."
          : primeiro
            ? `Pronto, você entrou como ${user.email}. Crie uma senha: das próximas vezes você entra com este e-mail e a senha.`
            : `Conta: ${user.email}`}
      </p>
      <PasswordForm to={to} primeiro={primeiro} />
    </Screen>
  );
}
