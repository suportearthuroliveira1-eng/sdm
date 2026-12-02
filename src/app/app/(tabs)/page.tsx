import { primeiroNome } from "@/lib/domain/nome";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Item, PageTitle } from "@/components/app/ui";
import { getJornada } from "@/lib/server/aluna";
import { minhasPastas } from "@/lib/server/pastas";
import { proximoPasso } from "@/lib/server/proximo";
import { configFluxo } from "@/lib/server/config-app";
import { passoPendente } from "@/lib/domain/onboarding";
import { ondeParouValido } from "@/lib/server/onde-parou";
import { Icone } from "@/components/ui/icone";
import { podeEntrarNoOculto } from "@/lib/server/pais-oculto";
import { escassez } from "@/lib/domain/pais-oculto";
import { requireStudent } from "@/lib/auth/session";
import { marcaApp } from "@/lib/server/marca";
import { dataCurta, situacaoAcesso } from "@/lib/domain/acesso";

export const metadata: Metadata = { title: "Início" };

// Início (aba 1) do fluxo ideal: I1 próximo passo, I2 meu caminho, I5 novidades.
export default async function Inicio() {
  const [j, pastas, fluxo, oculto, marca, { entitlements }] = await Promise.all([getJornada(), minhasPastas(), configFluxo(), requireStudent().then(({ student }) => podeEntrarNoOculto(student.id)), marcaApp(), requireStudent()]);
  const acesso = situacaoAcesso(entitlements);
  if (!j.student.boasVindasEm && !fluxo.pularBoasVindas) redirect("/app/a04"); // primeira vez: boas-vindas
  const prox = proximoPasso(j, pastas, passoPendente(j.student, fluxo));
  const parou = ondeParouValido(j.student.ultimaTela, prox.href);
  // parou exatamente no próximo passo: o cartão vira "continue de onde parou"
  const continuar = !parou && (j.student.ultimaTela as { path?: string } | null)?.path === prox.href;
  const pilotoParado = pastas.find((p) => {
    const pil = (p.estado.dados as { piloto?: { em?: string; fim?: string | null } }).piloto;
    return p.tipo === "proprio" && pil?.em && !pil.fim && !p.estado.temEbookPronto;
  });
  const aulaExiste = prox.aula && j.modulos.some((m) => m.aulas.some((a) => a.id === prox.aula));
  const principal = prox.pasta ?? pastas.find((p) => p.tipo !== "vitrine");

  return (
    <>
      <PageTitle k={`Oi, ${primeiroNome(j.student.nome)}`}>Seu caminho</PageTitle>
      {acesso.ate && acesso.diasRestantes != null ? (
        acesso.diasRestantes <= 2 ? (
          <div role="status" className="mb-3.5 flex items-center gap-3 rounded-2xl border border-c-amber/60 bg-[color-mix(in_srgb,var(--c-amber)_10%,var(--surface))] p-3.5">
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-c-amber text-accent-ink"><Icone nome="cadeado" tamanho={20} /></span>
            <span className="flex flex-col">
              <span className="font-bold leading-snug">{acesso.diasRestantes <= 1 ? "Hoje é o último dia do seu acesso" : `Faltam ${acesso.diasRestantes} dias do seu acesso`}</span>
              <span className="text-[0.875rem] text-text-2">Vai até {dataCurta(acesso.ate)}. Depois disso as aulas continuam abertas.</span>
            </span>
          </div>
        ) : (
          <p className="mb-3.5 mt-0 flex items-center gap-2 text-[0.9375rem] text-text-2"><Icone nome="check" tamanho={16} /> Seu acesso vai até <b className="text-text">{dataCurta(acesso.ate)}</b></p>
        )
      ) : null}
      <div className="grid gap-3.5 lg:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-3.5">
          {pilotoParado ? (
            <Link href={`/app/p/${pilotoParado.id}`} className="surge flex items-center gap-3 rounded-2xl border border-c-amber/60 bg-[color-mix(in_srgb,var(--c-amber)_10%,var(--surface))] p-4 text-text no-underline">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-c-amber text-accent-ink"><Icone nome="varinha" tamanho={22} /></span>
              <span className="flex flex-1 flex-col">
                <span className="text-[0.8rem] font-bold text-c-amber">A IA parou no meio</span>
                <span className="font-bold leading-snug">{pilotoParado.nome}: toque pra ela terminar</span>
              </span>
              <span aria-hidden className="shrink-0 text-lg font-bold text-c-amber">→</span>
            </Link>
          ) : null}

          {/* I1 · o próximo passo é sempre o primeiro (uma coisa só pra fazer) */}
          <section className="surge flex flex-col gap-3 rounded-2xl border-2 border-accent bg-sel p-4" aria-labelledby="prox">
            <span className="text-[0.85rem] font-bold text-accent-2">{continuar ? "Continue de onde parou" : "Seu próximo passo"}</span>
            <h2 id="prox" className="m-0 text-[1.3rem] font-bold leading-snug">{prox.titulo}</h2>
            {prox.descricao ? <p className="tx m-0">{prox.descricao}</p> : null}
            <Link href={prox.href} className="b1 no-underline">{continuar ? "Continuar" : "Fazer agora"}</Link>
            {aulaExiste ? <Link href={`/app/l02/${encodeURIComponent(prox.aula!)}`} className="b3 self-center no-underline">Prefiro ver a aula antes</Link> : null}
            <span className="flex items-center gap-1.5 text-[0.85rem] text-text-2"><Icone nome="escudo" tamanho={15} /> Nada é publicado nem cobrado sem você aprovar.</span>
          </section>

          {parou ? (
            <Link href={parou.path} className="flex items-center gap-3 rounded-2xl border border-line bg-surface p-3.5 text-text no-underline">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-c-sky/15 text-c-sky"><Icone nome={parou.tipo === "aula" ? "play" : "passos"} tamanho={20} /></span>
              <span className="flex flex-1 flex-col">
                <span className="text-[0.8rem] text-text-2">Da última vez você estava em</span>
                <span className="font-semibold leading-snug">{parou.titulo}</span>
              </span>
              <span aria-hidden className="shrink-0 text-lg text-c-sky">→</span>
            </Link>
          ) : null}

          {/* I2 · meu caminho: quantos passos já fez, sem palavras técnicas */}
          {principal ? (
            <Link href={`/app/p/${principal.id}`} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-4 text-text no-underline">
              <span className="flex items-center justify-between gap-2">
                <span className="font-bold">{principal.nome}</span>
                <span className="text-[0.85rem] text-text-2">{principal.etapas.filter((e) => e.ok).length} de {principal.etapas.length} passos</span>
              </span>
              <span className="flex h-2.5 overflow-hidden rounded-full bg-line" aria-hidden>
                <span className="rounded-full bg-ok" style={{ width: `${Math.max(4, Math.round((principal.etapas.filter((e) => e.ok).length / Math.max(principal.etapas.length, 1)) * 100))}%` }} />
              </span>
              <span className="text-[0.9rem] font-semibold text-accent-2">Ver todos os passos →</span>
            </Link>
          ) : null}
          {principal && principal.etapas.some((e) => e.ok && e.slug !== "entenda") ? (
            <Link href={`/app/p/${principal.id}/pronto`} className="flex items-center gap-3 rounded-2xl border border-ok-line bg-ok-bg px-4 py-3 text-ok-text no-underline">
              <Icone nome="olho" tamanho={18} />
              <span className="flex-1 font-bold">Ver tudo que já está pronto</span>
              <span aria-hidden>→</span>
            </Link>
          ) : null}

          {oculto.pode || (oculto.cfg.ligado && !escassez(oculto.cfg.venda, oculto.cfg.alunas.length, new Date()).encerrada) ? (
            <Link href="/app/oculto" className="oc-convite flex items-center gap-3 rounded-2xl border border-c-amber/60 p-4 text-text no-underline" style={{ background: "linear-gradient(135deg, #1a1030, #0b0814)" }}>
              <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#c9a227] text-[#2a1a0e]"><Icone nome="globo" tamanho={22} /></span>
              <span className="flex flex-1 flex-col">
                <span className="text-[0.8rem] font-bold text-c-amber">{oculto.pode ? "Liberado pra você" : "Novidade"}</span>
                <span className="text-[1.05rem] font-bold leading-snug">País Oculto</span>
                <span className="text-[0.85rem] text-text-2">{oculto.cfg.convite || "A IA mostra países onde quase ninguém do Brasil vende."}</span>
              </span>
              <span aria-hidden className="shrink-0 text-lg font-bold text-c-amber">→</span>
            </Link>
          ) : null}
        </div>

        <div className="flex flex-col gap-3.5">
          <div className="grid grid-cols-2 gap-2">
            {[
              { t: "Meus produtos", d: `${pastas.length} pasta${pastas.length === 1 ? "" : "s"}`, href: "/app/v01" },
              { t: "Aulas", d: `${j.vistas} de ${j.total} vistas`, href: "/app/l01" },
              { t: "Professora", d: "Tire uma dúvida", href: "/app/q01" },
              { t: "Glossário", d: "As palavras do SDM", href: "/app/l04" },
            ].map((a) => (
              <Item key={a.t} href={a.href} className="min-h-[84px] flex-col items-start gap-1 border border-line bg-surface">
                <span className="text-sm font-bold">{a.t}</span>
                <span className="mu">{a.d}</span>
              </Item>
            ))}
          </div>
          {marca.fotoAmanda ? (
            <div className="surge flex items-center gap-3 rounded-2xl border border-line bg-surface p-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={marca.fotoAmanda} alt={marca.nomeAmanda ?? "Amanda Gomes"} className="size-14 shrink-0 rounded-full border-2 border-accent object-cover" />
              <span className="flex flex-col"><span className="text-sm font-bold">{marca.nomeAmanda ?? "Amanda Gomes"}</span><span className="mu text-sm">{marca.recado || "Estou com você em cada passo."}</span></span>
            </div>
          ) : null}
        </div>
      </div>
    </>
  );
}
