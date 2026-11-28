import { AdminHead } from "../head";
import { requireAdmin } from "@/lib/auth/admin";
import { lerGravacao } from "@/lib/actions/gravacao";
import { AULAS_V7 } from "@/lib/domain/gravacao";
import { PainelGravacao } from "./painel";

export const metadata = { title: "Gravação das aulas" };

/** Acompanhamento da gravação das 130 aulas v7: gravada, editada, no ar, onde parou. */
export default async function Gravacao() {
  await requireAdmin(["admin", "conteudo", "suporte"]);
  const g = await lerGravacao();
  return (
    <section className="flex max-w-5xl flex-col gap-5">
      <AdminHead id="CONTEÚDO" t="Gravação das aulas" d="Versão final (v7): 130 aulas em 20 módulos mais o bônus. Marque cada aula quando for gravada, editada e publicada. Fica salvo pra todo o time." />
      <PainelGravacao mods={AULAS_V7.mods} aulas={AULAS_V7.aulas} inicial={g} />
    </section>
  );
}
