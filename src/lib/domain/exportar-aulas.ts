import type { AulasVisual } from "./aulas-visual";
import { REGRA_LABEL } from "./aulas-visual";
import { AULAS_V7, type Gravacao } from "./gravacao";

/**
 * Exportação das aulas (Admin → Aulas → Exportar tudo): planilhas, JSON e a lista
 * das imagens pra levar o conteúdo pra outra área de membros. Tudo puro: quem busca
 * no banco e no storage é a rota.
 */
export type TrilhaExp = { id: string; nome: string; parte: string | null; objetivo: string | null; regraLiberacao: keyof typeof REGRA_LABEL; materiais: unknown; ordem: number };
export type AulaExp = {
  id: string;
  moduleId: string;
  titulo: string;
  tipo: string | null;
  minutos: number | null;
  objetivo: string | null;
  roteiro: unknown;
  agoraFacaTexto: string | null;
  agoraFacaAlvo: string | null;
  videoUrl: string | null;
  materiais: unknown;
  requerEntitlements: string[];
  ordem: number;
  publicada: boolean;
  regravar: boolean;
};
export type TermoExp = { termo: string; definicao: string; oficial: boolean; aula: string | null };
export type DadosExport = { trilhas: TrilhaExp[]; aulas: AulaExp[]; visual: AulasVisual; glossario: TermoExp[]; gravacao: Gravacao; geradoEm: string };

/** Imagem a copiar pro ZIP: `path` é o caminho no storage (publico/...), `destino` o nome dentro do ZIP. */
export type ImagemExp = { path: string; destino: string };

const PREFIXO_PUBLICO = "/api/publico/";

/** CSV pro Excel em português: separador ";", aspas quando precisa, BOM e CRLF. Célula que começa com = + - @ ganha apóstrofo (não vira fórmula). */
export function csv(linhas: (string | number | boolean | null | undefined)[][]): string {
  const cel = (v: string | number | boolean | null | undefined) => {
    let s = v === null || v === undefined ? "" : typeof v === "boolean" ? (v ? "sim" : "não") : String(v);
    if (typeof v === "string" && /^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return /[";\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + linhas.map((l) => l.map(cel).join(";")).join("\r\n") + "\r\n";
}

function textoMateriais(m: unknown): string {
  if (!Array.isArray(m)) return "";
  return m
    .map((x) => {
      if (typeof x === "string") return x;
      if (x && typeof x === "object") {
        const o = x as Record<string, unknown>;
        const t = typeof o.titulo === "string" ? o.titulo : typeof o.nome === "string" ? o.nome : "";
        const u = typeof o.url === "string" ? o.url : typeof o.link === "string" ? o.link : "";
        return [t, u].filter(Boolean).join(" ");
      }
      return "";
    })
    .filter(Boolean)
    .join(" | ");
}

function textoRoteiro(r: unknown): string {
  if (!Array.isArray(r)) return "";
  return r
    .map((b) => {
      if (typeof b === "string") return b;
      if (b && typeof b === "object") {
        const o = b as Record<string, unknown>;
        return [o.titulo, o.texto].filter((x): x is string => typeof x === "string" && x.length > 0).join(": ");
      }
      return "";
    })
    .filter(Boolean)
    .join("\n\n");
}

/** Resolve uma imagem do visual: arquivo dentro do ZIP (enviada pelo admin) ou o link de fora, como está. */
function resolverImagem(url: string | undefined, destinoSemExt: string, imagens: ImagemExp[]): string {
  if (!url) return "";
  if (!url.startsWith(PREFIXO_PUBLICO)) return url;
  const resto = url.slice(PREFIXO_PUBLICO.length);
  const ext = (resto.split(".").pop() ?? "").toLowerCase();
  if (!/^(png|jpg|webp)$/.test(ext) || resto.split("/").some((p) => !p || p === "..")) return "";
  const destino = `${destinoSemExt}.${ext}`;
  imagens.push({ path: `publico/${resto}`, destino });
  return destino;
}

export type Exportacao = { textos: { nome: string; conteudo: string }[]; imagens: ImagemExp[]; resumo: { trilhas: number; aulas: number; comVideo: number; imagens: number } };

export function montarExportacao(d: DadosExport): Exportacao {
  const imagens: ImagemExp[] = [];
  const trilhaPorId = new Map(d.trilhas.map((t) => [t.id, t]));
  const ordemTrilha = new Map(d.trilhas.map((t, i) => [t.id, i]));
  const aulas = [...d.aulas].sort((a, b) => (ordemTrilha.get(a.moduleId) ?? 1e9) - (ordemTrilha.get(b.moduleId) ?? 1e9) || a.ordem - b.ordem || a.id.localeCompare(b.id, "pt-BR", { numeric: true }));

  const visTrilha = new Map(
    d.trilhas.map((t) => {
      const v = d.visual.modulos[t.id] ?? {};
      return [t.id, { capa: resolverImagem(v.capa, `imagens/trilhas/${t.id}-capa`, imagens), banner: resolverImagem(v.banner, `imagens/trilhas/${t.id}-banner`, imagens), cor: v.cor ?? "" }] as const;
    }),
  );
  const capaAula = new Map(aulas.map((a) => [a.id, resolverImagem(d.visual.aulas[a.id]?.capa, `imagens/aulas/${a.id}-capa`, imagens)] as const));

  const trilhasCsv = csv([
    ["ordem", "trilha", "nome", "parte", "objetivo", "liberacao", "aulas", "capa", "banner", "cor", "materiais"],
    ...d.trilhas.map((t, i) => {
      const v = visTrilha.get(t.id)!;
      return [i + 1, t.id, t.nome, t.parte, t.objetivo, REGRA_LABEL[t.regraLiberacao] ?? t.regraLiberacao, aulas.filter((a) => a.moduleId === t.id).length, v.capa, v.banner, v.cor, textoMateriais(t.materiais)];
    }),
  ]);

  const aulasCsv = csv([
    ["ordem", "trilha", "nome_da_trilha", "parte", "aula", "titulo", "tipo", "minutos", "objetivo", "agora_faca", "link_do_video", "capa_da_aula", "publicada", "regravar", "acesso_extra", "materiais", "roteiro"],
    ...aulas.map((a, i) => {
      const t = trilhaPorId.get(a.moduleId);
      return [i + 1, a.moduleId, t?.nome ?? "", t?.parte ?? "", a.id, a.titulo, a.tipo, a.minutos, a.objetivo, a.agoraFacaTexto, a.videoUrl, capaAula.get(a.id) ?? "", a.publicada, a.regravar, a.requerEntitlements.join(" ou ").toUpperCase(), textoMateriais(a.materiais), textoRoteiro(a.roteiro)];
    }),
  ]);

  const videosCsv = csv([["aula", "titulo", "link_do_video"], ...aulas.filter((a) => a.videoUrl).map((a) => [a.id, a.titulo, a.videoUrl])]);

  const glossarioCsv = csv([["termo", "definicao", "oficial", "aula"], ...d.glossario.map((g) => [g.termo, g.definicao, g.oficial, g.aula])]);

  const modV7 = new Map(AULAS_V7.mods.map((m) => [m.id, m]));
  const gravacaoCsv = csv([
    ["aula", "modulo", "nome_do_modulo", "grupo", "titulo", "tipo", "minutos", "objetivo", "tarefa", "usa_o_app", "gravada", "editada", "no_ar", "data", "anotacao"],
    ...AULAS_V7.aulas.map((a) => {
      const s = d.gravacao.aulas[a.k] ?? {};
      const m = modV7.get(a.mod);
      return [a.id, a.mod, m?.nome ?? "", m?.grupo ?? "", a.titulo, a.tipo, a.min, a.objetivo, a.tarefa, a.app, !!s.gravada, !!s.editada, !!s.noar, s.data ?? "", s.obs ?? ""];
    }),
  ]);

  const comVideo = aulas.filter((a) => a.videoUrl).length;
  const json = JSON.stringify(
    {
      geradoEm: d.geradoEm,
      trilhas: d.trilhas.map((t) => ({ ...t, ...visTrilha.get(t.id), aulas: aulas.filter((a) => a.moduleId === t.id).map((a) => ({ ...a, capa: capaAula.get(a.id) || null })) })),
      glossario: d.glossario,
      gravacaoV7: AULAS_V7.aulas.map((a) => ({ ...a, status: d.gravacao.aulas[a.k] ?? {} })),
    },
    null,
    2,
  );

  const leiaMe = [
    "SDM · Exportação das aulas",
    `Gerado em ${d.geradoEm}`,
    "",
    `${d.trilhas.length} trilhas · ${aulas.length} aulas · ${comVideo} com vídeo · ${imagens.length} imagens`,
    "",
    "O que tem aqui",
    "- aulas.csv: todas as aulas na ordem do app (trilha, título, objetivo, tarefa, link do vídeo, capa, materiais). Abre no Excel e no Google Planilhas.",
    "- trilhas.csv: as trilhas (módulos) com objetivo, regra de liberação, capa e banner.",
    "- videos.csv: só aula, título e link do vídeo, pra colar na outra plataforma.",
    "- glossario.csv: os termos do glossário.",
    "- gravacao-aulas-v7.csv: as 130 aulas da versão final e o que já foi gravado, editado e subido.",
    "- conteudo.json: tudo junto, pra quem for importar por sistema.",
    "- imagens/trilhas e imagens/aulas: capas e banners enviados pelo admin, com o nome da trilha ou da aula.",
    "",
    "Sobre os vídeos",
    "O app não guarda o arquivo do vídeo: cada aula tem o link de onde ele está hospedado (YouTube, Vimeo, Panda, Bunny, Drive ou .mp4).",
    "Na outra área de membros, use esse mesmo link ou baixe o arquivo original na plataforma onde ele foi enviado.",
    "Aula sem link em aulas.csv ainda não tem vídeo cadastrado no app.",
    "",
  ].join("\r\n");

  return {
    textos: [
      { nome: "LEIA-ME.txt", conteudo: leiaMe },
      { nome: "aulas.csv", conteudo: aulasCsv },
      { nome: "trilhas.csv", conteudo: trilhasCsv },
      { nome: "videos.csv", conteudo: videosCsv },
      { nome: "glossario.csv", conteudo: glossarioCsv },
      { nome: "gravacao-aulas-v7.csv", conteudo: gravacaoCsv },
      { nome: "conteudo.json", conteudo: json },
    ],
    imagens,
    resumo: { trilhas: d.trilhas.length, aulas: aulas.length, comVideo, imagens: imagens.length },
  };
}
