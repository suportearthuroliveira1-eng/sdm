import type { Metadata } from "next";
import { cookies } from "next/headers";
import { TamanhoLetra } from "@/components/ux/letra";
import Link from "next/link";
import { PageTitle } from "@/components/app/ui";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getAdmin } from "@/lib/auth/admin";
import { requireStudent } from "@/lib/auth/session";
import { isActive, PRODUCTS, type Product } from "@/lib/domain/entitlements";

const NOME_PRODUTO: Record<Product, string> = { sdm: "Sistema Dólar Mundial (curso e app)", up1: "Países Ocultos", d1: "Países Ocultos · combinação pronta", up2: "Mentoria", d2: "Gravações e grupo" };

export const metadata: Metadata = { title: "Perfil" };

// U01 · Perfil (protótipo): dados, trilha, acessos, instalar, sair. Diagnóstico e trilha editáveis: Fases 2–3.
export default async function U01() {
  const [{ student, entitlements }, admin, ck] = await Promise.all([requireStudent(), getAdmin(), cookies()]);
  const letra = ck.get("letra")?.value ?? "normal";
  const trilha = student.trilhaPago && student.trilhaOrg ? "Pago + orgânico" : student.trilhaPago ? "Pago" : student.trilhaOrg ? "Orgânico" : "ainda não escolhida";
  const dados: [string, string][] = [
    ["E-mail", student.email],
    ["WhatsApp", student.whatsapp ?? "—"],
    ["País onde mora", student.paisMora ?? "—"],
    ["Trilha", trilha],
  ];
  return (
    <>
      <PageTitle>Perfil</PageTitle>
      <div className="grid gap-3.5 lg:grid-cols-2 lg:items-start">
        <div className="flex flex-col gap-3.5">
          <div className="cd gap-2"><TamanhoLetra inicial={letra} /></div>
          <div className="flex items-center gap-3.5">
            <span aria-hidden className="flex size-[60px] flex-none items-center justify-center rounded-full bg-[#3B2F5C] text-[1.375rem] font-bold">{student.nome.charAt(0).toUpperCase()}</span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span className="text-lg font-bold">{student.nome}</span>
              <span className="mu truncate text-[0.8125rem]">{student.email}</span>
            </span>
          </div>
          <dl className="m-0 flex flex-col rounded-2xl bg-surface">
            {dados.map(([l, v]) => (
              <div key={l} className="flex justify-between gap-3 border-b border-line-3 px-3.5 py-3 text-[0.8125rem] last:border-0">
                <dt className="mu text-[0.8125rem]">{l}</dt>
                <dd className="m-0 text-right">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="flex flex-col gap-3.5">
          <span className="lb">O que você tem</span>
          <ul className="m-0 flex list-none flex-col rounded-2xl bg-surface p-0">
            {PRODUCTS.filter((p) => entitlements.some((e) => e.produto === p && isActive(e))).map((p) => (
              <li key={p} className="flex items-center justify-between gap-3 border-b border-line-3 px-3.5 py-3 last:border-0">
                <span className="text-[0.95rem]">{NOME_PRODUTO[p]}</span>
                <span className="font-bold text-ok">Liberado</span>
              </li>
            ))}
          </ul>
          <span className="lb">Meu caminho</span>
          <div className="cd gap-1.5">
            <span className="text-[0.9375rem] font-bold">{({ afiliada: "Afiliada do SDM", produto: "Meu produto com a IA", ambos: "Os dois caminhos", depois: "Ainda não escolhido" } as Record<string, string>)[student.caminho ?? ""] ?? "Ainda não escolhido"}</span>
            <span className="mu">Divulgação: {trilha}</span>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Link href="/app/caminho" className="b2 no-underline">Trocar de caminho</Link>
              <Link href="/app/a05?q=0" className="b2 no-underline">Responder as perguntas de novo</Link>
            </div>
            <span className="mu">Pode mexer sem medo: o que você já fez continua salvo.</span>
          </div>
          <span className="lb">Ajuda</span>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/app/q01" className="b2 no-underline">Professora e suporte</Link>
            <Link href="/app/l04" className="b2 no-underline">Glossário</Link>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link href="/app/senha" className="b2 no-underline">Trocar senha</Link>
            <Link href="/app/a03" className="b2 no-underline">Instalar na tela</Link>
          </div>
          {admin ? <Link href="/admin" className="b2 no-underline">Abrir o painel admin</Link> : null}
          <SignOutButton className="b2 mt-2 text-[#F6C9D1]" />
        </div>
      </div>
    </>
  );
}
