import type { EntitlementLike, Product } from "./entitlements";

/**
 * Acesso de teste (7 dias) de quem compra pela Hubla, e o que vale depois que vence.
 * Regra da dona (2026-12-02): compra do SDM ou do País Oculto libera o app por N dias;
 * no dia seguinte o app trava, mas as aulas continuam abertas.
 */
export const DIAS_TESTE_PADRAO = 7;
const DIA = 86_400_000;

/** Fim do acesso de teste a partir de agora. */
export function fimDoTeste(agora: Date, dias: number): Date {
  return new Date(agora.getTime() + Math.max(1, Math.round(dias)) * DIA);
}

/**
 * Novo prazo quando chega uma compra: nunca encurta o que ela já tem.
 * Sem prazo (liberada pelo time) continua sem prazo; prazo maior que o novo fica.
 */
export function novoPrazo(atual: { status: EntitlementLike["status"]; fimEm?: Date | null } | undefined, novo: Date, agora = new Date()): Date | null {
  if (!atual || atual.status !== "active") return novo;
  if (!atual.fimEm) return null;
  return atual.fimEm.getTime() > Math.max(novo.getTime(), agora.getTime()) ? atual.fimEm : novo;
}

/** Já teve o produto liberado (mesmo que o prazo tenha vencido). Reembolso e chargeback não contam. */
export function teveProduto(list: EntitlementLike[], product: Product) {
  return list.some((e) => e.produto === product && e.status === "active");
}

export type SituacaoAcesso = {
  /** Pode usar o app inteiro. */
  ativo: boolean;
  /** Teve o teste e o prazo acabou (só aulas). */
  vencido: boolean;
  /** Até quando (null = sem prazo). */
  ate: Date | null;
  /** Dias que faltam, arredondado pra cima (null = sem prazo). */
  diasRestantes: number | null;
};

export function situacaoAcesso(list: EntitlementLike[], agora = new Date()): SituacaoAcesso {
  const sdm = list.find((e) => e.produto === "sdm" && e.status === "active");
  if (!sdm) return { ativo: false, vencido: false, ate: null, diasRestantes: null };
  const ate = sdm.fimEm ?? null;
  if (!ate) return { ativo: true, vencido: false, ate: null, diasRestantes: null };
  const falta = ate.getTime() - agora.getTime();
  return { ativo: falta > 0, vencido: falta <= 0, ate, diasRestantes: falta > 0 ? Math.ceil(falta / DIA) : 0 };
}

/** Telas que continuam abertas depois que o teste vence: aulas, glossário, perfil, senha e o aviso. */
const ABERTAS_APOS_TESTE = ["/app/l01", "/app/l02", "/app/l04", "/app/u01", "/app/senha", "/app/fim-teste"];

export function abertaAposTeste(path: string | null | undefined) {
  if (!path) return false;
  return ABERTAS_APOS_TESTE.some((p) => path === p || path.startsWith(`${p}/`));
}

/** Data curta em pt-BR, no fuso de Brasília (ex.: 09/12). */
export function dataCurta(d: Date) {
  return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", timeZone: "America/Sao_Paulo" });
}
