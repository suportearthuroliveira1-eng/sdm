import type { Metadata } from "next";
import { Screen } from "@/components/ui/screen";
import { ResendForm, SupportBox } from "./forms";

export const metadata: Metadata = { title: "Não recebi meu acesso" };

// A02 · Sem acesso (protótipo: reenviar + falar com o time).
export default function A02() {
  return (
    <Screen id="A02" head={{ k: "Acesso", t: "Não recebi meu acesso" }} back="/app/a01">
      <p className="tx">O acesso chega no seu e-mail logo depois da compra, com um botão pra entrar. Não chegou, venceu ou esqueceu a senha? Digite o e-mail da compra: um botão novo chega nele (confira também o spam e a aba Promoções).</p>
      <ResendForm />
      <SupportBox />
    </Screen>
  );
}
