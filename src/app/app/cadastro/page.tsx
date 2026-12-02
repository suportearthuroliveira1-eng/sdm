import type { Metadata } from "next";
import Link from "next/link";
import { Screen } from "@/components/ui/screen";
import { getSetting } from "@/lib/server/settings";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Criar conta" };

/** Com a entrega automática ligada o cadastro fecha: a conta nasce na compra e o acesso chega por e-mail. */
export default async function Cadastro() {
  const aberto = await getSetting<boolean>("cadastro_aberto", true);
  if (!aberto) {
    return (
      <Screen id="CADASTRO" head={{ k: "Acesso", t: "Sua conta já está pronta" }} back="/app/a01">
        <p className="tx">Quem compra o SDM não precisa criar conta: ela é criada na compra e o acesso chega no e-mail que você usou pra pagar.</p>
        <p className="tx">Não achou o e-mail? Confira o spam e a aba Promoções, ou peça um novo aqui embaixo.</p>
        <Link href="/app/a02" className="b1 no-underline">Receber meu acesso no e-mail</Link>
        <Link href="/app/a01" className="b3 no-underline">Já tenho senha: entrar</Link>
      </Screen>
    );
  }
  return (
    <Screen id="CADASTRO" head={{ k: "Acesso", t: "Criar conta" }} back="/app/a01">
      <p className="tx">Use o e-mail da sua compra e crie uma senha. Não precisa de código.</p>
      <SignupForm />
    </Screen>
  );
}
